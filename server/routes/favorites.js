const express = require("express");
const db = require("../db");
const { authRequired } = require("../middleware/auth");

const router = express.Router();
router.use(authRequired);

// Toggle favorite
router.post("/toggle", async (req, res) => {
  const { event_id } = req.body;
  if (!event_id) return res.status(400).json({ error: "event_id обязателен" });

  const existing = await db.getAsync(
    "SELECT id FROM favorites WHERE user_id = ? AND event_id = ?", [req.userId, event_id]
  );

  if (existing) {
    await db.runAsync("DELETE FROM favorites WHERE id = ?", [existing.id]);
    res.json({ favorited: false });
  } else {
    await db.runAsync("INSERT INTO favorites (user_id, event_id) VALUES (?,?)", [req.userId, event_id]);
    res.json({ favorited: true });
  }
});

// My favorites
router.get("/my", async (req, res) => {
  const favorites = await db.allAsync(
    `SELECT e.*, f.created_at as favorited_at FROM favorites f
     JOIN events e ON f.event_id = e.id WHERE f.user_id = ?
     ORDER BY f.created_at DESC`,
    [req.userId]
  );
  res.json({ favorites: favorites.map(e => ({ ...e, tags: JSON.parse(e.tags || "[]") })) });
});

// Check if event is favorited
router.get("/check/:eventId", async (req, res) => {
  const fav = await db.getAsync(
    "SELECT id FROM favorites WHERE user_id = ? AND event_id = ?", [req.userId, req.params.eventId]
  );
  res.json({ favorited: !!fav });
});

module.exports = router;
