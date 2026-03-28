const db = require("../../config/database");

const getKiosks = async () => {
  const query = `
    SELECT
      k.id, k.name, k.location, k.status, k.last_active, 
      ka.username, 
      ka.is_active as account_active -- Lấy trạng thái kích hoạt tài khoản
    FROM kiosks k
    LEFT JOIN kiosk_accounts ka ON ka.kiosk_id = k.id
    ORDER BY k.created_at ASC
  `;
  const result = await db.query(query);
  const now = Date.now();

  const items = result.rows.map((row, index) => {
    const lastActive = row.last_active ? new Date(row.last_active) : null;
    
    // LOGIC MỚI: Nếu Admin chỉnh status khác 'active', Kiosk sẽ Offline ngay lập tức
    const isOnline = row.status === 'active' && 
                     lastActive && 
                     (Date.now() - lastActive.getTime() <= 60 * 1000); 

    return {
      id: row.id,
      code: `K${String(index + 1).padStart(3, "0")}`,
      name: row.name,
      location: row.location || "",
      status: row.status, 
      is_online: Boolean(isOnline), // Đây là field dùng để hiển thị Xanh/Đỏ
      account_active: row.account_active,
      last_active: row.last_active,
      username: row.username || null,
    };
  });

  return {
    items,
    summary: {
      total: items.length,
      online: items.filter((x) => x.is_online).length, // Dashboard sẽ lấy con số này
      offline: items.filter((x) => !x.is_online).length,
      disabled: items.filter((x) => x.account_active === false).length,
    },
  };
};

// Cập nhật nhịp đập từ Kiosk
const updateLastActive = async (id) => {
  await db.query(
    "UPDATE kiosks SET last_active = NOW(), updated_at = NOW() WHERE id = $1",
    [id]
  );
};

const updateKioskConfig = async (id, { name, location, status, account_active }) => {
  const client = await db.pool.connect();
  
  try {
    await client.query('BEGIN');

    // 1. Cập nhật bảng kiosks 
    const kioskResult = await client.query(`
      UPDATE kiosks
      SET name = $1, location = $2, status = $3, updated_at = NOW()
      WHERE id = $4
      RETURNING *
    `, [name, location, status, id]);

    // 2. SỬA LỖI Ở ĐÂY: Chỉ cập nhật bảng account nếu giá trị gửi lên là True/False chuẩn xác
    if (typeof account_active === 'boolean') {
      await client.query(`
        UPDATE kiosk_accounts
        SET is_active = $1, updated_at = NOW()
        WHERE kiosk_id = $2
      `, [account_active, id]);
    }

    await client.query('COMMIT');
    return kioskResult.rows[0];
  } catch (e) {
    await client.query('ROLLBACK');
    console.error("Lỗi cập nhật cấu hình Kiosk:", e.message);
    throw e;
  } finally {
    client.release();
  }
};

module.exports = {
  getKiosks,
  updateLastActive,
  updateKioskConfig
};