const db = require("../../config/database");

// 1. Lấy thông tin tài khoản
exports.getAccountById = async (id) => {
  const result = await db.query(`
    SELECT id, shop_id, username, email, phone, role, is_active, last_login 
    FROM shop_staffs 
    WHERE id = $1
  `, [id]);
  return result.rows[0];
};
exports.updateProfile = async (id, { email, phone, username }) => {
  const result = await db.query(`
    UPDATE shop_staffs
    SET 
      email = COALESCE($1, email),
      phone = COALESCE($2, phone),
      username = COALESCE($3, username), -- Thêm dòng này
      updated_at = NOW()
    WHERE id = $4
    RETURNING id, username, email, phone, role
  `, [email, phone, username, id]); // $4 là id
  return result.rows[0];
};

//Cập nhật cấu hình Shop (Nếu là Admin)
exports.updateShopConfig = async (shopId, { zalo_oa_id }) => {
  await db.query(`
    UPDATE shops 
    SET zalo_oa_id = $1, updated_at = NOW() 
    WHERE id = $2
  `, [zalo_oa_id, shopId]);
};

// 3. Lấy mật khẩu cũ (để kiểm tra)
exports.getPasswordHash = async (id) => {
  const result = await db.query(`
    SELECT password_hash FROM shop_staffs WHERE id = $1
  `, [id]);
  return result.rows[0];
};

// 4. Lưu mật khẩu mới
exports.updatePassword = async (id, newPasswordHash) => {
  await db.query(`
    UPDATE shop_staffs 
    SET password_hash = $1, updated_at = NOW() 
    WHERE id = $2
  `, [newPasswordHash, id]);
};
