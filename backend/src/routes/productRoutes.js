
const router = require("express").Router();
const controller = require("../controllers/productController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", asyncHandler(controller.getProducts));
router.get("/categories", asyncHandler(controller.getProductCategories));
router.get("/:id", asyncHandler(controller.getProduct));
router.post("/", asyncHandler(controller.createProduct));
router.put("/:id", asyncHandler(controller.updateProduct));
router.delete("/:id", asyncHandler(controller.deleteProduct));

module.exports = router;
