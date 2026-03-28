const pool = require("../../config/database");

exports.getUsers = async (searchQuery = "") => {
  const result = await pool.query(`
    SELECT DISTINCT ON (u.id)
      u.id,
      u.full_name,     
      u.phone,
      u.avatar_url,
      u.zalo_user_id,
      u.created_at,    
      su.shop_id,
      su.last_seen_at,
      su.total_sessions,
      su.source,
      su.consent_marketing -- Lấy thêm quyền gửi quảng cáo
    FROM users u                       
    LEFT JOIN shop_users su ON u.id = su.user_id  
    WHERE u.full_name ILIKE $1 OR u.phone ILIKE $1
    ORDER BY u.id, su.last_seen_at DESC NULLS LAST
  `, [`%${searchQuery}%`]);

  return result.rows;
};

exports.getUserById = async (id) => {
  const result = await pool.query(`
    SELECT
      u.id,
      u.full_name,     -- Đã sửa thành full_name
      u.phone,
      u.avatar_url,
      su.shop_id,
      su.first_seen_at,
      su.last_seen_at,
      su.total_sessions,
      su.source
    FROM shop_users su
    JOIN users u ON u.id = su.user_id
    WHERE u.id = $1
  `, [id]);

  return result.rows[0];
};

exports.createUser = async ({ full_name, phone, avatar_url, shop_id, source }) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Insert vào bảng users (bỏ email vì trong ảnh không thấy có cột email)
    const user = await client.query(`
      INSERT INTO users(full_name, phone, avatar_url)
      VALUES($1, $2, $3)
      RETURNING *
    `, [full_name, phone, avatar_url]);

    // Insert vào bảng shop_users
    await client.query(`
      INSERT INTO shop_users(shop_id, user_id, first_seen_at, last_seen_at, source, total_sessions)
      VALUES($1, $2, NOW(), NOW(), $3, 1)
    `, [shop_id, user.rows[0].id, source || 'direct']);

    await client.query("COMMIT");
    return user.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

exports.updateUser = async (id, { full_name, phone, avatar_url }) => {
  const result = await pool.query(`
    UPDATE users
    SET
      full_name = $1,
      phone = $2,
      avatar_url = COALESCE($3, avatar_url),
      updated_at = NOW()
    WHERE id = $4
    RETURNING *
  `, [full_name, phone, avatar_url, id]);

  return result.rows[0];
};

exports.deleteUser = async (id) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM shop_users WHERE user_id = $1", [id]);
    await client.query("DELETE FROM users WHERE id = $1", [id]);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};