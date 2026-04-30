const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

const FAVORITE_EVENT_FIELDS = `
  e.id,
  e.title,
  e.category,
  COALESCE(e.short_desc, substr(e.description, 1, 140)) as short_desc,
  e.image,
  e.date,
  e.time,
  e.venue,
  e.price,
  e.price_max,
  e.total_tickets,
  e.tickets_sold,
  e.tags,
  e.rating,
  e.featured
`;

router.use(authRequired);

router.post("/toggle", async (req, res) => {
  const { event_id: eventId } = req.body;
  if (!eventId) {
    return res.status(400).json({ error: "event_id обязателен" });
  }

  const existing = await db.getAsync(
    "SELECT id FROM favorites WHERE user_id = ? AND event_id = ?",
    [req.userId, eventId]
  );

  if (existing) {
    await db.runAsync("DELETE FROM favorites WHERE id = ?", [existing.id]);
    return res.json({ favorited: false });
  }

  await db.runAsync("INSERT INTO favorites (user_id, event_id) VALUES (?,?)", [req.userId, eventId]);
  res.json({ favorited: true });
});

router.get("/my", async (req, res) => {
  const favorites = await db.allAsync(
    `SELECT ${FAVORITE_EVENT_FIELDS}, f.created_at as favorited_at
     FROM favorites f
     JOIN events e ON f.event_id = e.id
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC`,
    [req.userId]
  );

  res.json({
    favorites: favorites.map((event) => ({ ...event, tags: JSON.parse(event.tags || "[]") })),
  });
});

router.get("/check/:eventId", async (req, res) => {
  const favorite = await db.getAsync(
    "SELECT id FROM favorites WHERE user_id = ? AND event_id = ?",
    [req.userId, req.params.eventId]
  );

  res.json({ favorited: Boolean(favorite) });
});

module.exports = router;
