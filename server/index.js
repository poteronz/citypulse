require("dotenv").config();
const compression = require("compression");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const express = require("express");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const hpp = require("hpp");
const path = require("path");

const authRoutes = require("./routes/auth");
const eventRoutes = require("./routes/events");
const favoriteRoutes = require("./routes/favorites");
const profileRoutes = require("./routes/profile");
const ticketRoutes = require("./routes/tickets");

const app = express();
const PORT = process.env.PORT || 5000;

const defaultDevOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
const configuredOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
  : [];
const allowedOrigins = process.env.NODE_ENV === "production"
  ? (configuredOrigins.length > 0 ? configuredOrigins : ["https://citypulse.vercel.app"])
  : [...new Set([...defaultDevOrigins, ...configuredOrigins])];

function resolveAppUrl(req) {
  return (process.env.APP_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
}

app.set("trust proxy", 1);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(hpp());
app.use(compression());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true,
}));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Слишком много запросов, попробуйте позже" },
});

app.use("/images", express.static(path.join(__dirname, "public/images")));

app.get("/robots.txt", (req, res) => {
  const appUrl = resolveAppUrl(req);
  res.type("text/plain").send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${appUrl}/sitemap.xml`);
});

app.get("/sitemap.xml", async (req, res) => {
  const appUrl = resolveAppUrl(req);
  const db = require("./db");
  const events = await db.allAsync("SELECT id FROM events WHERE date >= date('now')");
  const urls = [{ loc: "/", priority: "1.0" }, ...events.map((event) => ({ loc: `/event/${event.id}`, priority: "0.8" }))];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${appUrl}${url.loc}</loc><priority>${url.priority}</priority></url>`).join("\n")}
</urlset>`;

  res.type("application/xml").send(xml);
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/profile", profileRoutes);

app.use((req, res) => res.status(404).json({ error: "Маршрут не найден" }));
app.use((error, req, res, next) => {
  console.error("Server error:", error);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

app.listen(PORT, () => {
  console.log(`CityPulse API запущен на http://localhost:${PORT}`);
});
