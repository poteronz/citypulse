const express = require("express");
const db = require("../db");
const { optionalAuth } = require("../middleware/auth");

const router = express.Router();

// List events with filters
router.get("/", optionalAuth, async (req, res) => {
  const { category, search, tag, date, free, sort, featured } = req.query;
  let query = "SELECT * FROM events WHERE date >= date('now')";
  const params = [];

  if (category) { query += " AND category = ?"; params.push(category); }
  if (search) { query += " AND (title LIKE ? OR description LIKE ? OR venue LIKE ?)"; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  if (tag) { query += " AND tags LIKE ?"; params.push(`%${tag}%`); }
  if (date) { query += " AND date = ?"; params.push(date); }
  if (free === "true") { query += " AND price = 0"; }
  if (featured === "true") { query += " AND featured = 1"; }

  switch (sort) {
    case "price_asc": query += " ORDER BY price ASC"; break;
    case "price_desc": query += " ORDER BY price DESC"; break;
    case "popular": query += " ORDER BY tickets_sold DESC"; break;
    case "rating": query += " ORDER BY rating DESC"; break;
    default: query += " ORDER BY date ASC, time ASC";
  }

  const events = await db.allAsync(query, params);
  const parsed = events.map(e => ({ ...e, tags: JSON.parse(e.tags || "[]") }));
  res.json({ events: parsed });
});

// Categories
router.get("/categories", async (req, res) => {
  const rows = await db.allAsync("SELECT DISTINCT category FROM events ORDER BY category");
  res.json({ categories: rows.map(r => r.category) });
});

// Recommendations (simple: same category, not same event)
router.get("/recommendations", optionalAuth, async (req, res) => {
  let events;
  if (req.userId) {
    const user = await db.getAsync("SELECT interests FROM users WHERE id = ?", [req.userId]);
    const interests = JSON.parse(user?.interests || "[]");
    if (interests.length > 0) {
      const tagConds = interests.map(() => "tags LIKE ?").join(" OR ");
      events = await db.allAsync(
        `SELECT * FROM events WHERE date >= date('now') AND (${tagConds}) ORDER BY rating DESC LIMIT 6`,
        interests.map(i => `%${i}%`)
      );
    }
  }
  if (!events || events.length === 0) {
    events = await db.allAsync("SELECT * FROM events WHERE date >= date('now') ORDER BY rating DESC LIMIT 6");
  }
  res.json({ events: events.map(e => ({ ...e, tags: JSON.parse(e.tags || "[]") })) });
});

// Event detail
router.get("/:id", async (req, res) => {
  const event = await db.getAsync("SELECT * FROM events WHERE id = ?", [req.params.id]);
  if (!event) return res.status(404).json({ error: "Событие не найдено" });
  event.tags = JSON.parse(event.tags || "[]");

  const reviews = await db.allAsync(
    "SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.event_id = ? ORDER BY r.created_at DESC",
    [req.params.id]
  );

  const ticketsLeft = event.total_tickets - event.tickets_sold;
  res.json({ event, reviews, ticketsLeft });
});

module.exports = router;
