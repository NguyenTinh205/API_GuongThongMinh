const dashboardRepo = require("../../repositories/admin/dashboard.repo");

const getDashboard = async (req, res, next) => {
  try {
    const summary = await dashboardRepo.getDashboardSummary();

    return res.json({
      success: true,
      summary
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard
};