
const router = require("express").Router();
const controller = require("../controllers/purchaseController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", asyncHandler(controller.getPurchases));
router.post("/", asyncHandler(controller.createPurchase));
router.patch("/:id/status", asyncHandler(controller.updatePurchaseStatus));

module.exports = router;
