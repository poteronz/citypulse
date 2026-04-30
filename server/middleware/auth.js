const jwt = require("jsonwebtoken");

function generateTokens(userId) {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
  });

  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
  });

  return { accessToken, refreshToken };
}

function authRequired(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "Требуется авторизация" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ error: "Недействительный токен" });
  }
}

function optionalAuth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (token) {
    try {
      req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    } catch {
      req.userId = null;
    }
  }
  next();
}

function getRefreshCookieOptions() {
  const secure = process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production";
  const requestedSameSite = (process.env.COOKIE_SAME_SITE || (secure ? "none" : "lax")).toLowerCase();
  const sameSite = !secure && requestedSameSite === "none" ? "lax" : requestedSameSite;

  return {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: process.env.COOKIE_PATH || "/",
  };
}

function setRefreshCookie(res, refreshToken) {
  res.cookie("refreshToken", refreshToken, getRefreshCookieOptions());
}

function clearRefreshCookie(res) {
  const { maxAge, ...cookieOptions } = getRefreshCookieOptions();
  res.clearCookie("refreshToken", cookieOptions);
}

module.exports = {
  authRequired,
  clearRefreshCookie,
  generateTokens,
  getRefreshCookieOptions,
  optionalAuth,
  setRefreshCookie,
};
