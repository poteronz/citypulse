require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const hpp = require("hpp");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const path = require("path");

const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/events");
const ticketRoutes = require("./routes/tickets");
const favoriteRoutes = require("./routes/favorites");
const profileRoutes = require("./routes/profile");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(hpp());
app.use(compression());
app.use(cors({
  origin: process.env.NODE_ENV === "production"
    ? process.env.CORS_ORIGINS?.split(",") || ["https://citypulse.vercel.app"]
    : "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20,
  message: { error: "Слишком много запросов, попробуйте позже" },
});

app.use("/images", express.static(path.join(__dirname, "public/images")));

// SEO
app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send("User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://citypulse.local/sitemap.xml");
});
app.get("/sitemap.xml", async (req, res) => {
  const db = require("./db");
  const events = await db.allAsync("SELECT id FROM events WHERE date >= date('now')");
  const urls = [
    { loc: "/", priority: "1.0" },
    ...events.map(e => ({ loc: `/event/${e.id}`, priority: "0.8" })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>https://citypulse.local${u.loc}</loc><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>`;
  res.type("application/xml").send(xml);
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/profile", profileRoutes);

app.use((req, res) => res.status(404).json({ error: "Маршрут не найден" }));
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

app.listen(PORT, () => {
  console.log(`🎭 CityPulse API запущен на http://localhost:${PORT}`);
});
