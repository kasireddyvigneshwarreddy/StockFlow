
const router = require("express").Router();
const controller = require("../controllers/saleController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", asyncHandler(controller.getSales));
router.post("/", asyncHandler(controller.createSale));
router.patch("/:id/payment", asyncHandler(controller.updatePaymentStatus));

module.exports = router;
