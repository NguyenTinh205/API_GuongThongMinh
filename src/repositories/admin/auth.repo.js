const db = require("../../config/database");

/**
 * Tìm nhân viên dựa trên tên đăng nhập
 */
exports.findByUsername = async (username) => {
  // THÊM LOG ĐỂ KIỂM TRA
  console.log("--- Query tìm username:", username);

  const result = await db.query(
    // Dùng ILIKE thay vì =
    "SELECT id, shop_id, username, password_hash, role, is_active FROM shop_staffs WHERE username ILIKE $1",
    [username]
  );

  console.log("--- Kết quả từ DB:", result.rows); 
  return result.rows[0];
};

/**
 * Cập nhật thời gian đăng nhập cuối cùng
 */
exports.updateLastLogin = async (userId) => {
  await db.query(
    "UPDATE shop_staffs SET updated_at = NOW() WHERE id = $1",
    [userId]
  );
};

exports.registerShopAndOwner = async (data) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN'); // Bắt đầu giao dịch

    // Tạo Shop
    const shopRes = await client.query(
      `INSERT INTO public.shops (id, name, slug, status, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, 'active', NOW(), NOW()) RETURNING id`,
      [data.shopName, data.shopSlug]
    );
    const shopId = shopRes.rows[0].id;

    // Tạo Staff (Owner)
    const staffRes = await client.query(
      `INSERT INTO public.shop_staffs (id, shop_id, username, password_hash, role, email, phone, is_active, created_at, updated_at)
       VALUES (gen_random_uuid(), $1, $2, $3, 'owner', $4, $5, true, NOW(), NOW()) RETURNING username`,
      [shopId, data.username, data.passwordHash, data.email, data.phone]
    );

    await client.query('COMMIT'); // Hoàn tất thành công
    return { shopId, user: staffRes.rows[0] };
  } catch (err) {
    await client.query('ROLLBACK'); // Nếu lỗi thì hủy bỏ toàn bộ thay đổi
    throw err;
  } finally {
    client.release();
  }
};