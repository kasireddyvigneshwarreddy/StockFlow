
const router = require("express").Router();
const controller = require("../controllers/saleController");
const asyncHandler = require("../middleware/asyncHandler");

router.get("/", asyncHandler(controller.getSales));
router.post("/", asyncHandler(controller.createSale));
router.patch("/:id/payment", asyncHandler(controller.updatePaymentStatus));

module.exports = router;
