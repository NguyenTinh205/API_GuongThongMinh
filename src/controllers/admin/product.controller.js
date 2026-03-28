const productRepo = require("../../repositories/admin/product.repo");
const xlsx = require('xlsx');

// 1. Lấy danh sách
const getProducts = async (req, res, next) => {
  try {
    const items = await productRepo.getProductsWithVariants();
    res.json({ success: true, items });
  } catch (error) { next(error); }
};

// 2. Tạo sản phẩm
const createProduct = async (req, res, next) => {
  try {
    if (!req.body) {
      return res.status(400).json({ success: false, message: "Không nhận được dữ liệu body" });
    }
    let { shop_id, category_id, name, description, status, variants } = req.body;

    let uploadedFileUrl = null;
    if (req.file) {
      uploadedFileUrl = `/uploads/${req.file.filename}`;
    }

    if (typeof variants === 'string') {
      variants = JSON.parse(variants);
    }

    const processedVariants = variants.map(v => ({
      ...v,
      image_urls: uploadedFileUrl ? [uploadedFileUrl] : []
    }));

    const productId = await productRepo.createProduct({
      shop_id,
      category_id,
      name,
      description,
      status,
      variants: processedVariants
    });

    res.status(201).json({ success: true, message: "Tạo sản phẩm thành công" });
  } catch (error) {
    next(error);
  }
};

// 3. Cập nhật sản phẩm
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!req.body) return res.status(400).json({ success: false, message: "Không nhận được dữ liệu" });

    const { name, description, status } = req.body;
    let image_url = null;

    if (req.file) {
      image_url = `/uploads/${req.file.filename}`;
    }

    const item = await productRepo.updateProduct(id, { name, description, status, image_url });
    res.json({ success: true, message: "Cập nhật thành công", item });
  } catch (error) { next(error); }
};

// 4. Xóa sản phẩm
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    await productRepo.deleteProduct(id);
    res.json({ success: true, message: "Đã xóa sản phẩm thành công" });
  } catch (error) { next(error); }
};

// 5. Thêm biến thể
const addVariant = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = req.body;
    if (req.files) {
      data.image_urls = req.files.map(file => `/uploads/${file.filename}`);
    }
    const variant = await productRepo.addVariant(id, data);
    res.status(201).json({ success: true, variant });
  } catch (error) { next(error); }
};

// 6. Cập nhật biến thể
const updateVariant = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    const data = req.body;
    if (req.files && req.files.length > 0) {
      data.image_urls = req.files.map(file => `/uploads/${file.filename}`);
    }
    const variant = await productRepo.updateVariant(variantId, data);
    res.json({ success: true, variant });
  } catch (error) { next(error); }
};

// 7. Xóa biến thể
const deleteVariant = async (req, res, next) => {
  try {
    const { variantId } = req.params;
    await productRepo.deleteVariant(variantId);
    res.json({ success: true, message: "Đã xóa biến thể thành công" });
  } catch (error) { next(error); }
};

// 8. IMPORT EXCEL (Hàm quan trọng nhất)
const importProducts = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Không tìm thấy file!" });

    const workbook = xlsx.readFile(req.file.path);
    const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

    if (sheetData.length === 0) return res.status(400).json({ success: false, message: "File Excel trống!" });

    // Gom nhóm dữ liệu chuẩn
    const groupedData = sheetData.reduce((acc, row) => {
      const productName = row.name;
      if (!acc[productName]) {
        acc[productName] = {
          name: productName,
          description: row.description || "",
          status: row.status || 'active',
          variants: []
        };
      }
      acc[productName].variants.push({
        sku: row.sku,
        size: row.size,
        color: row.color || "",
        price: Number(row.price) || 0,
        stock: Number(row.stock) || 0,
        image_urls: row.image_url ? [row.image_url] : [] 
      });
      return acc;
    }, {});

    const shop_id = "48f195c0-aa01-4b35-8f86-95529f12f114";
    const result = await productRepo.bulkImport(shop_id, Object.values(groupedData));

    res.json({ success: true, message: `Đã nhập thành công ${result.count} sản phẩm!` });
  } catch (error) {
    console.error("LỖI IMPORT CHI TIẾT:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addVariant,
  updateVariant,
  deleteVariant,
  importProducts
};