const express = require("express");
const crypto = require("crypto");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const { ticketRules, handleValidation } = require("../middleware/validate");

const router = express.Router();
router.use(authRequired);

// Buy ticket
router.post("/", ticketRules, handleValidation, async (req, res) => {
  const { event_id, quantity } = req.body;
  const event = await db.getAsync("SELECT * FROM events WHERE id = ?", [event_id]);
  if (!event) return res.status(404).json({ error: "Событие не найдено" });

  const ticketsLeft = event.total_tickets - event.tickets_sold;
  if (ticketsLeft < quantity) return res.status(409).json({ error: `Осталось только ${ticketsLeft} билетов` });

  const totalPrice = event.price * quantity;
  const ticketCode = crypto.randomBytes(6).toString("hex").toUpperCase();

  await db.runAsync("UPDATE events SET tickets_sold = tickets_sold + ? WHERE id = ?", [quantity, event_id]);
  const result = await db.runAsync(
    "INSERT INTO tickets (user_id, event_id, quantity, total_price, ticket_code) VALUES (?,?,?,?,?)",
    [req.userId, event_id, quantity, totalPrice, ticketCode]
  );

  const ticket = await db.getAsync(
    `SELECT t.*, e.title as event_title, e.date as event_date, e.time as event_time,
     e.venue as event_venue, e.address as event_address
     FROM tickets t JOIN events e ON t.event_id = e.id WHERE t.id = ?`,
    [result.lastID]
  );

  res.status(201).json({ ticket });
});

// My tickets
router.get("/my", async (req, res) => {
  const tickets = await db.allAsync(
    `SELECT t.*, e.title as event_title, e.date as event_date, e.time as event_time,
     e.venue as event_venue, e.address as event_address, e.category as event_category,
     e.price as event_price
     FROM tickets t JOIN events e ON t.event_id = e.id
     WHERE t.user_id = ? ORDER BY e.date ASC`,
    [req.userId]
  );
  res.json({ tickets });
});

// Cancel ticket
router.delete("/:id", async (req, res) => {
  const ticket = await db.getAsync("SELECT * FROM tickets WHERE id = ? AND user_id = ?", [req.params.id, req.userId]);
  if (!ticket) return res.status(404).json({ error: "Билет не найден" });
  if (ticket.status !== "active") return res.status(400).json({ error: "Билет уже отменён" });

  await db.runAsync("UPDATE events SET tickets_sold = tickets_sold - ? WHERE id = ?", [ticket.quantity, ticket.event_id]);
  await db.runAsync("UPDATE tickets SET status = 'cancelled' WHERE id = ?", [ticket.id]);
  res.json({ message: "Билет отменён" });
});

module.exports = router;
