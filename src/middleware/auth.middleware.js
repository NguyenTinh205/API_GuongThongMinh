const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    // 1. Kiểm tra token tồn tại
    if (!token || token === "undefined" || token === "null") {
      console.log("❌ Middleware: Không tìm thấy Token");
      return res.status(401).json({ success: false, message: "Vui lòng đăng nhập lại!" });
    }

    // 2. SỬA TẠI ĐÂY: Đảm bảo SECRET_KEY khớp 100% với file .env
    const SECRET_KEY = process.env.JWT_SECRET || "access_secret_key"; 

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
      if (err) {
        console.error("❌ Middleware: Giải mã thất bại -", err.message);
        // Trả về 401 để Frontend dễ xử lý quay về trang Login
        return res.status(401).json({ success: false, message: "Phiên đăng nhập hết hạn hoặc không hợp lệ!" });
      }

      // 3. Lưu thông tin vào req
      // Token của bạn chứa { id, role, shop_id }
      req.user = decoded; 
      
      console.log(`✅ Middleware: Xác thực thành công User [${decoded.id}] cho Shop [${decoded.shop_id}]`);
      next();
    });
  } catch (err) {
    console.error("❌ Middleware: Lỗi hệ thống -", err.message);
    return res.status(500).json({ success: false, message: "Lỗi hệ thống Middleware" });
  }
};