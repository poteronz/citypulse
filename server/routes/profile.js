const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { authRequired } = require("../middleware/auth");
const { body } = require("express-validator");
const { handleValidation } = require("../middleware/validate");

const router = express.Router();
router.use(authRequired);

// Get full profile with stats
router.get("/", async (req, res) => {
  const user = await db.getAsync(
    "SELECT id, name, email, phone, interests, created_at FROM users WHERE id = ?", [req.userId]
  );
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });
  user.interests = JSON.parse(user.interests || "[]");

  const stats = await db.getAsync(`
    SELECT
      COUNT(CASE WHEN status = 'active' THEN 1 END) as active_tickets,
      COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_tickets,
      COUNT(*) as total_tickets,
      COALESCE(SUM(CASE WHEN status = 'active' THEN total_price END), 0) as total_spent
    FROM tickets WHERE user_id = ?
  `, [req.userId]);

  const favCount = await db.getAsync(
    "SELECT COUNT(*) as count FROM favorites WHERE user_id = ?", [req.userId]
  );

  const recentTickets = await db.allAsync(`
    SELECT t.*, e.title as event_title, e.date as event_date, e.time as event_time,
           e.venue as event_venue, e.category as event_category
    FROM tickets t JOIN events e ON t.event_id = e.id
    WHERE t.user_id = ? ORDER BY t.created_at DESC LIMIT 5
  `, [req.userId]);

  res.json({
    user,
    stats: { ...stats, favorites: favCount?.count || 0 },
    recentTickets,
  });
});

// Update profile
router.put("/update", [
  body("name").optional().trim().isLength({ min: 2, max: 100 }).escape(),
  body("phone").optional().trim().escape(),
  body("interests").optional().isArray(),
], handleValidation, async (req, res) => {
  const { name, phone, interests } = req.body;
  const updates = [];
  const params = [];

  if (name) { updates.push("name = ?"); params.push(name); }
  if (phone !== undefined) { updates.push("phone = ?"); params.push(phone || null); }
  if (interests) { updates.push("interests = ?"); params.push(JSON.stringify(interests)); }

  if (updates.length === 0) return res.status(400).json({ error: "Нечего обновлять" });

  params.push(req.userId);
  await db.runAsync(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`, params);

  const user = await db.getAsync("SELECT id, name, email, phone, interests FROM users WHERE id = ?", [req.userId]);
  user.interests = JSON.parse(user.interests || "[]");
  res.json({ user, message: "Профиль обновлён" });
});

// Change password
router.put("/password", [
  body("currentPassword").notEmpty().withMessage("Текущий пароль обязателен"),
  body("newPassword").isLength({ min: 6 }).withMessage("Новый пароль не менее 6 символов"),
], handleValidation, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await db.getAsync("SELECT password FROM users WHERE id = ?", [req.userId]);
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return res.status(400).json({ error: "Неверный текущий пароль" });

  const hash = await bcrypt.hash(newPassword, 10);
  await db.runAsync("UPDATE users SET password = ? WHERE id = ?", [hash, req.userId]);
  res.json({ message: "Пароль изменён" });
});

// Purchase history with pagination
router.get("/history", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const offset = (page - 1) * limit;

  const total = await db.getAsync("SELECT COUNT(*) as count FROM tickets WHERE user_id = ?", [req.userId]);
  const tickets = await db.allAsync(`
    SELECT t.*, e.title as event_title, e.date as event_date, e.time as event_time,
           e.venue as event_venue, e.category as event_category, e.price as event_price
    FROM tickets t JOIN events e ON t.event_id = e.id
    WHERE t.user_id = ? ORDER BY t.created_at DESC LIMIT ? OFFSET ?
  `, [req.userId, limit, offset]);

  res.json({
    tickets,
    pagination: { page, limit, total: total?.count || 0, pages: Math.ceil((total?.count || 0) / limit) },
  });
});

module.exports = router;
