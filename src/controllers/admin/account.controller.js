const accountRepo = require("../../repositories/admin/account.repo");
const bcrypt = require("bcryptjs");

exports.getMe = async (req, res) => {
  try {
    // 1. Kiểm tra xem Middleware đã gán user vào chưa
    if (!req.user || !req.user.id) {
      console.log("⚠️ Không tìm thấy thông tin user trong Token");
      return res.status(401).json({ success: false, message: "Phiên đăng nhập không hợp lệ" });
    }

    const userId = req.user.id; 
    console.log("--- Đang lấy hồ sơ cho ID:", userId);
    
    const account = await accountRepo.getAccountById(userId);
    
    if (!account) {
      return res.status(404).json({ success: false, message: "Không tìm thấy tài khoản" });
    }
    
    res.json({ success: true, data: account });
  } catch (err) {
    console.error("❌ LỖI TẠI GET_ME:", err.message); 
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user?.id || MOCK_USER_ID;
    // Bóc tách thêm username từ body
    const { email, phone, username } = req.body; 
    
    // Lấy thông tin user hiện tại để xem role (đảm bảo bảo mật phía server)
    const currentAccount = await accountRepo.getAccountById(userId);
    
    // Logic: Nếu KHÔNG phải admin mà cố tình gửi username khác đi thì chặn lại
    let finalUsername = currentAccount.username;
    if (currentAccount.role === 'admin' && username) {
      finalUsername = username;
    }

    const updatedAccount = await accountRepo.updateProfile(userId, { 
      email, 
      phone, 
      username: finalUsername 
    });

    res.json({ success: true, data: updatedAccount, message: "Cập nhật thành công" });
  } catch (err) {
    console.error("❌ LỖI UPDATE_PROFILE:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// BỔ SUNG: API cập nhật cấu hình Shop dành riêng cho Admin
exports.updateShopSettings = async (req, res) => {
  try {
    const userId = req.user?.id || MOCK_USER_ID;
    const account = await accountRepo.getAccountById(userId);

    // Chặn nếu không phải admin
    if (account.role !== 'admin') {
      return res.status(403).json({ success: false, message: "Bạn không có quyền chỉnh sửa cấu hình Shop" });
    }

    const { zalo_oa_id } = req.body;
    await accountRepo.updateShopConfig(account.shop_id, { zalo_oa_id });

    res.json({ success: true, message: "Cập nhật cấu hình Shop thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const userId = req.user?.id || MOCK_USER_ID;
    const { oldPassword, newPassword } = req.body;

    // 1. Lấy mã hash mật khẩu cũ từ DB
    const account = await accountRepo.getPasswordHash(userId);
    if (!account) return res.status(404).json({ success: false, message: "Tài khoản không tồn tại" });

    // 2. So sánh mật khẩu cũ
    const isMatch = await bcrypt.compare(oldPassword, account.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Mật khẩu hiện tại không chính xác!" });
    }

    // 3. Mã hóa mật khẩu mới
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    // 4. Lưu vào DB
    await accountRepo.updatePassword(userId, newHash);

    res.json({ success: true, message: "Đổi mật khẩu thành công" });
  } catch (err) {
    console.error("❌ LỖI CHANGE_PASSWORD:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};