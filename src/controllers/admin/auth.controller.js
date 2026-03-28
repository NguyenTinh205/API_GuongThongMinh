const authRepo = require("../../repositories/admin/auth.repo");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET_KEY = process.env.JWT_SECRET || "YOUR_SUPER_SECRET_KEY";

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // BƯỚC 1: Kiểm tra đầu vào
    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ tài khoản và mật khẩu!" });
    }

    // BƯỚC 2: Gọi Repo để tìm user
    const user = await authRepo.findByUsername(username);

    if (!user) {
      return res.status(401).json({ success: false, message: "Tài khoản không tồn tại trên hệ thống!" });
    }

    // BƯỚC 3: Kiểm tra trạng thái hoạt động
    if (!user.is_active) {
      return res.status(403).json({ success: false, message: "Tài khoản của bạn hiện đang bị khóa!" });
    }

    // BƯỚC 4: Kiểm tra trùng khớp mật khẩu
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    
    // Lưu ý: Nếu đang test với mật khẩu chưa hash, hãy dùng: if (password !== user.password_hash)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Mật khẩu bạn nhập không chính xác!" });
    }

    // BƯỚC 5: Tạo Token (Chìa khóa)
    const token = jwt.sign(
      { 
        id: user.id, 
        role: user.role, 
        shop_id: user.shop_id 
      }, 
      SECRET_KEY, 
      { expiresIn: "1d" }
    );

    // BƯỚC 6: Cập nhật thời gian đăng nhập (không cần đợi - chạy ngầm)
    authRepo.updateLastLogin(user.id);

    // BƯỚC 7: Trả về kết quả cho Frontend
    res.json({
      success: true,
      token: token, 
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        shop_id: user.shop_id
      }
    });

  } catch (err) {
    console.error(" LỖI LOGIN:", err.message);
    res.status(500).json({ success: false, message: "Lỗi hệ thống, vui lòng thử lại sau!" });
  }
};
// shop staff 
exports.register = async (req, res) => {
  try {
    const { shopName, username, password, email, phone } = req.body;

    // BƯỚC 1: Kiểm tra các trường bắt buộc không được để trống
    if (!shopName || !username || !password || !email || !phone) {
      return res.status(400).json({ 
        success: false, 
        message: "Vui lòng nhập đầy đủ tất cả các thông tin đăng ký!" 
      });
    }

    // BƯỚC 2: Kiểm tra định dạng Email cơ bản
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: "Định dạng Email không hợp lệ!" });
    }

    // BƯỚC 3: Kiểm tra username đã tồn tại chưa
    const existingUser = await authRepo.findByUsername(username);
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Tên đăng nhập này đã có người sử dụng!" });
    }

    // BƯỚC 4: Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // BƯỚC 5: Tạo Slug cho Shop (Corner Fashion -> corner-fashion)
    const shopSlug = shopName.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');

    // BƯỚC 6: Gọi Repo để lưu vào DB (sử dụng Transaction)
    const result = await authRepo.registerShopAndOwner({
      shopName,
      shopSlug,
      username,
      passwordHash,
      email,
      phone
    });

    // THÔNG BÁO THÀNH CÔNG
    return res.status(201).json({
      success: true,
      message: "Chúc mừng! Cửa hàng và tài khoản quản trị đã được tạo thành công.",
      data: {
        shop_id: result.shopId,
        username: result.user.username
      } 
    });

  } catch (err) {
    console.error("LỖI HỆ THỐNG KHI ĐĂNG KÝ:", err.message);
    
    // Kiểm tra các lỗi đặc thù từ PostgreSQL (ví dụ trùng email)
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: "Email hoặc số điện thoại này đã được đăng ký!" });
    }

    // THÔNG BÁO THẤT BẠI CHUNG
    return res.status(500).json({ 
      success: false, 
      message: "Đăng ký không thành công do lỗi hệ thống. Vui lòng thử lại sau ít phút!" 
    });
  }
};
