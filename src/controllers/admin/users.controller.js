const userRepo = require("../../repositories/admin/users.repo");

// 1. Lấy danh sách users
exports.getUsers = async (req, res) => {
  try {
    const search = req.query.search || "";
    const users = await userRepo.getUsers(search);
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 2. Lấy chi tiết 1 user
exports.getUserById = async (req, res) => {
  try {
    const user = await userRepo.getUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "Không tìm thấy người dùng" });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 3. Tạo user mới
exports.createUser = async (req, res) => {
  try {
    const newUser = await userRepo.createUser(req.body);
    res.status(201).json({ success: true, data: newUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 4. Cập nhật user
exports.updateUser = async (req, res) => {
  try {
    const updatedUser = await userRepo.updateUser(req.params.id, req.body);
    res.json({ success: true, data: updatedUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// 5. Xóa user
exports.deleteUser = async (req, res) => {
  try {
    await userRepo.deleteUser(req.params.id);
    res.json({ success: true, message: "Xóa người dùng thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};