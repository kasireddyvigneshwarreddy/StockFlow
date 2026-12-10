const router = require("express").Router();
const controller = require("../controllers/dashboardController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/authMiddleware");

router.get("/summary", protect, asyncHandler(controller.getSummary));

module.exports = router;
