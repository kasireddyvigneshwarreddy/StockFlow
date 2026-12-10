
const router = require("express").Router();
const controller = require("../controllers/stockController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/history", asyncHandler(controller.getStockHistory));
router.post("/adjust", asyncHandler(controller.adjustStock));

module.exports = router;
