
const router = require("express").Router();
const controller = require("../controllers/supplierController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", asyncHandler(controller.getSuppliers));
router.get("/:id", asyncHandler(controller.getSupplier));
router.post("/", asyncHandler(controller.createSupplier));
router.put("/:id", asyncHandler(controller.updateSupplier));
router.delete("/:id", asyncHandler(controller.deleteSupplier));

module.exports = router;
