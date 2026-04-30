const express = require("express");
const db = require("../db");
const { optionalAuth } = require("../middleware/auth");

const router = express.Router();

const EVENT_CARD_FIELDS = `
  id,
  title,
  category,
  COALESCE(short_desc, substr(description, 1, 140)) as short_desc,
  image,
  date,
  time,
  venue,
  price,
  price_max,
  total_tickets,
  tickets_sold,
  tags,
  rating,
  featured
`;

function parseEventRow(event) {
  return { ...event, tags: JSON.parse(event.tags || "[]") };
}

router.get("/", optionalAuth, async (req, res) => {
  const { category, search, tag, date, free, sort, featured } = req.query;
  let query = `SELECT ${EVENT_CARD_FIELDS} FROM events WHERE date >= date('now')`;
  const params = [];

  if (category) {
    query += " AND category = ?";
    params.push(category);
  }

  if (search) {
    query += " AND (title LIKE ? OR description LIKE ? OR venue LIKE ?)";
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (tag) {
    query += " AND tags LIKE ?";
    params.push(`%${tag}%`);
  }

  if (date) {
    query += " AND date = ?";
    params.push(date);
  }

  if (free === "true") {
    query += " AND price = 0";
  }

  if (featured === "true") {
    query += " AND featured = 1";
  }

  switch (sort) {
    case "price_asc":
      query += " ORDER BY price ASC";
      break;
    case "price_desc":
      query += " ORDER BY price DESC";
      break;
    case "popular":
      query += " ORDER BY tickets_sold DESC";
      break;
    case "rating":
      query += " ORDER BY rating DESC";
      break;
    default:
      query += " ORDER BY date ASC, time ASC";
  }

  const events = await db.allAsync(query, params);
  res.json({ events: events.map(parseEventRow) });
});

router.get("/categories", async (req, res) => {
  const rows = await db.allAsync("SELECT DISTINCT category FROM events ORDER BY category");
  res.json({ categories: rows.map((row) => row.category) });
});

router.get("/recommendations", optionalAuth, async (req, res) => {
  let events;

  if (req.userId) {
    const user = await db.getAsync("SELECT interests FROM users WHERE id = ?", [req.userId]);
    const interests = JSON.parse(user?.interests || "[]");

    if (interests.length > 0) {
      const tagConditions = interests.map(() => "tags LIKE ?").join(" OR ");
      events = await db.allAsync(
        `SELECT ${EVENT_CARD_FIELDS} FROM events WHERE date >= date('now') AND (${tagConditions}) ORDER BY rating DESC LIMIT 6`,
        interests.map((interest) => `%${interest}%`)
      );
    }
  }

  if (!events || events.length === 0) {
    events = await db.allAsync(
      `SELECT ${EVENT_CARD_FIELDS} FROM events WHERE date >= date('now') ORDER BY rating DESC LIMIT 6`
    );
  }

  res.json({ events: events.map(parseEventRow) });
});

router.get("/:id", async (req, res) => {
  const event = await db.getAsync("SELECT * FROM events WHERE id = ?", [req.params.id]);
  if (!event) {
    return res.status(404).json({ error: "Событие не найдено" });
  }

  event.tags = JSON.parse(event.tags || "[]");

  const reviews = await db.allAsync(
    "SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.event_id = ? ORDER BY r.created_at DESC",
    [req.params.id]
  );

  const ticketsLeft = Math.max(event.total_tickets - event.tickets_sold, 0);
  res.json({ event, reviews, ticketsLeft });
});

module.exports = router;
