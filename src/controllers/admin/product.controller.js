const productRepo = require("../../repositories/admin/product.repo");

const getProducts = async (req, res, next) => {
  try {

    const items = await productRepo.getProductsWithVariants();

    return res.json({
      success: true,
      items,
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
};