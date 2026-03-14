const repo = require("../../repositories/admin/kiosks.repo");

const getKiosks = async (req, res, next) => {
  try {
    const data = await repo.getKiosks();

    return res.json({
      success: true,
      items: data.items,
      summary: data.summary,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getKiosks,
};