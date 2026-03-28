const kioskRepo = require("../../repositories/admin/kiosks.repo");

exports.getKiosks = async (req, res) => {
  try {
    const data = await kioskRepo.getKiosks();
    res.json({
      success: true,
      ...data
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- ĐIỀU 1: Xử lý request cập nhật nhịp đập ---
exports.heartbeat = async (req, res) => {
  try {
    const { id } = req.params;
    await kioskRepo.updateLastActive(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateKiosk = async (req, res) => {
  try {
    const { id } = req.params;
    // BỔ SUNG: Thêm account_active vào đây
    const { name, location, status, account_active } = req.body; 

    // TRUYỀN THÊM: account_active vào hàm config
    const updated = await kioskRepo.updateKioskConfig(id, { 
      name, 
      location, 
      status, 
      account_active 
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: "Không tìm thấy Kiosk" });
    }

    res.json({
      success: true,
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};