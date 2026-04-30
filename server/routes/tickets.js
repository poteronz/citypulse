const crypto = require("crypto");
const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const { handleValidation, ticketRules } = require("../middleware/validate");

const router = express.Router();

router.use(authRequired);

router.post("/", ticketRules, handleValidation, async (req, res) => {
  const { event_id: eventId, quantity } = req.body;

  try {
    await db.execAsync("BEGIN IMMEDIATE TRANSACTION");

    const event = await db.getAsync(
      "SELECT id, title, date, time, venue, address, price, total_tickets, tickets_sold FROM events WHERE id = ?",
      [eventId]
    );

    if (!event) {
      await db.execAsync("ROLLBACK");
      return res.status(404).json({ error: "Событие не найдено" });
    }

    const updateResult = await db.runAsync(
      `UPDATE events
       SET tickets_sold = tickets_sold + ?
       WHERE id = ? AND tickets_sold + ? <= total_tickets`,
      [quantity, eventId, quantity]
    );

    if (updateResult.changes === 0) {
      const freshEvent = await db.getAsync(
        "SELECT total_tickets, tickets_sold FROM events WHERE id = ?",
        [eventId]
      );
      const ticketsLeft = Math.max((freshEvent?.total_tickets || 0) - (freshEvent?.tickets_sold || 0), 0);
      await db.execAsync("ROLLBACK");
      return res.status(409).json({
        error: ticketsLeft > 0 ? `Осталось только ${ticketsLeft} билетов` : "Билеты закончились",
        ticketsLeft,
      });
    }

    const totalPrice = event.price * quantity;
    const ticketCode = crypto.randomBytes(6).toString("hex").toUpperCase();
    const result = await db.runAsync(
      "INSERT INTO tickets (user_id, event_id, quantity, total_price, ticket_code) VALUES (?,?,?,?,?)",
      [req.userId, eventId, quantity, totalPrice, ticketCode]
    );

    const ticket = await db.getAsync(
      `SELECT t.*, e.title as event_title, e.date as event_date, e.time as event_time,
              e.venue as event_venue, e.address as event_address
       FROM tickets t
       JOIN events e ON t.event_id = e.id
       WHERE t.id = ?`,
      [result.lastID]
    );

    await db.execAsync("COMMIT");

    const ticketsLeft = Math.max(event.total_tickets - event.tickets_sold - quantity, 0);
    res.status(201).json({ ticket, ticketsLeft });
  } catch (error) {
    try {
      await db.execAsync("ROLLBACK");
    } catch {
      // Ignore rollback errors so the original failure is surfaced.
    }

    console.error("Ticket purchase error:", error);
    res.status(500).json({ error: "Не удалось оформить билет" });
  }
});

router.get("/my", async (req, res) => {
  const tickets = await db.allAsync(
    `SELECT t.*, e.title as event_title, e.date as event_date, e.time as event_time,
            e.venue as event_venue, e.address as event_address, e.category as event_category,
            e.price as event_price
     FROM tickets t
     JOIN events e ON t.event_id = e.id
     WHERE t.user_id = ?
     ORDER BY e.date ASC`,
    [req.userId]
  );

  res.json({ tickets });
});

router.delete("/:id", async (req, res) => {
  try {
    await db.execAsync("BEGIN IMMEDIATE TRANSACTION");

    const ticket = await db.getAsync(
      "SELECT * FROM tickets WHERE id = ? AND user_id = ?",
      [req.params.id, req.userId]
    );

    if (!ticket) {
      await db.execAsync("ROLLBACK");
      return res.status(404).json({ error: "Билет не найден" });
    }

    if (ticket.status !== "active") {
      await db.execAsync("ROLLBACK");
      return res.status(400).json({ error: "Билет уже отменен" });
    }

    await db.runAsync(
      "UPDATE events SET tickets_sold = MAX(tickets_sold - ?, 0) WHERE id = ?",
      [ticket.quantity, ticket.event_id]
    );
    await db.runAsync("UPDATE tickets SET status = 'cancelled' WHERE id = ?", [ticket.id]);

    await db.execAsync("COMMIT");
    res.json({ message: "Билет отменен" });
  } catch (error) {
    try {
      await db.execAsync("ROLLBACK");
    } catch {
      // Ignore rollback errors so the original failure is surfaced.
    }

    console.error("Ticket cancel error:", error);
    res.status(500).json({ error: "Не удалось отменить билет" });
  }
});

module.exports = router;
