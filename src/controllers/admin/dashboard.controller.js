const dashboardRepo = require("../../repositories/admin/dashboard.repo");

const getDashboard = async (req, res, next) => {
  try {
    // 1. Lấy shop_id từ token (do middleware authShop gán vào)
    const { shop_id } = req.user; 

    // 2. Truyền shop_id vào repo để lấy đúng dữ liệu của shop đó
    const summary = await dashboardRepo.getDashboardSummary(shop_id);

    // 3. QUAN TRỌNG: Trả về key 'data' thay vì 'summary'
    return res.json({
      success: true,
      data: summary 
    });
  } catch (error) {
    console.error("🔥 Lỗi Dashboard Controller:", error.message);
    next(error);
  }
};

module.exports = { getDashboard };