const router = require("express").Router();
const controller = require("../controllers/authController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/authMiddleware");
const { createRateLimiter } = require("../middleware/rateLimiter");

const limitRegistration = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
});

const limitLogin = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

router.post("/register", limitRegistration, asyncHandler(controller.register));
router.post("/login", limitLogin, asyncHandler(controller.login));
router.get("/me", protect, asyncHandler(controller.getMe));

module.exports = router;
