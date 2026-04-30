const { body, validationResult } = require("express-validator");

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

const registerRules = [
  body("name").trim().notEmpty().withMessage("Имя обязательно").isLength({ min: 2, max: 100 }).escape(),
  body("email").trim().isEmail().withMessage("Некорректный email").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Пароль не менее 6 символов"),
];

const loginRules = [
  body("email").trim().isEmail().withMessage("Некорректный email").normalizeEmail(),
  body("password").notEmpty().withMessage("Пароль обязателен"),
];

const ticketRules = [
  body("event_id").isInt({ min: 1 }).withMessage("Некорректный ID события"),
  body("quantity").isInt({ min: 1, max: 10 }).withMessage("От 1 до 10 билетов"),
];

module.exports = { handleValidation, registerRules, loginRules, ticketRules };
