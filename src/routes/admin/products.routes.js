const express = require("express");
const router = express.Router();
const productController = require("../../controllers/admin/product.controller");
const { route } = require("./users.routes");
const upload = require("../../config/multer")

router.get("/", productController.getProducts);
router.post("/", upload.single('image'), productController.createProduct); // Chỉ giữ dòng này

router.put("/:id", upload.single('image'), productController.updateProduct); // Chỉ giữ dòng này

router.delete("/:id", productController.deleteProduct);

// Biến thể 
router.post("/:id/variants", upload.array('images', 5), productController.addVariant);
router.put("/variants/:variantId", upload.array('images', 5), productController.updateVariant);
router.delete("/variants/:variantId", productController.deleteVariant);

router.post("/import", upload.single('file'), productController.importProducts);
module.exports = router;