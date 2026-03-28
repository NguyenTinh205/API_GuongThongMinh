  const db = require("../../config/database");

  // 1. Lấy danh sách kèm biến thể và ẢNH
  const getProductsWithVariants = async () => {
    const query = `
      SELECT 
        p.id AS product_id, 
        p.name AS product_name, 
        p.description, 
        p.status,
        pv.id AS variant_id, 
        pv.sku, 
        pv.size, 
        pv.color, 
        pv.price, 
        pv.stock,
        pv.image_urls -- Lấy cột mảng hình ảnh từ bảng biến thể
      FROM products p
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.deleted_at IS NULL
      ORDER BY p.created_at DESC, pv.created_at ASC
    `;
    
    const result = await db.query(query);
    const map = new Map();

    for (const row of result.rows) {
      if (!map.has(row.product_id)) {
        map.set(row.product_id, {
          id: row.product_id,
          name: row.product_name,
          description: row.description,
          status: row.status,
          // Logic: Lấy ảnh đầu tiên của biến thể đầu tiên làm ảnh đại diện sản phẩm
          image_url: (row.image_urls && row.image_urls.length > 0) ? row.image_urls[0] : null,
          variants: [],
        });
      }

      if (row.variant_id) {
        map.get(row.product_id).variants.push({
          id: row.variant_id,
          sku: row.sku,
          size: row.size,
          color: row.color,
          price: row.price,
          stock: row.stock,
          image_urls: row.image_urls || [], // Trả về mảng ảnh của từng biến thể
        });
        
        // Nếu sản phẩm chưa có image_url (do dòng đầu tiên bị null), 
        // nhưng dòng này có ảnh thì cập nhật lại cho sản phẩm
        if (!map.get(row.product_id).image_url && row.image_urls?.length > 0) {
          map.get(row.product_id).image_url = row.image_urls[0];
        }
      }
    }
    
    return Array.from(map.values());
  };

  // 2. Tạo sản phẩm kèm ẢNH và Biến thể
  const createProduct = async (productData) => {
    const { shop_id, category_id, name, description, status, variants } = productData;
    
    // Lấy client từ pool để chạy Transaction
    const client = await db.pool.connect(); 

    try {
      await client.query('BEGIN');
      
      const pRes = await client.query(
        `INSERT INTO products (shop_id, category_id, name, description, status) 
        VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [shop_id, category_id || null, name, description, status || 'active']
      );
      const productId = pRes.rows[0].id;

      if (variants && variants.length > 0) {
        for (const v of variants) {
          // Đảm bảo image_urls là mảng []
          const images = Array.isArray(v.image_urls) ? v.image_urls : [];
          
          await client.query(
            `INSERT INTO product_variants (product_id, sku, size, color, price, stock, image_urls) 
            VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [productId, v.sku, v.size, v.color || null, v.price, v.stock, images]
          );
        }
      }

      await client.query('COMMIT');
      return productId;
    } catch (e) {
      await client.query('ROLLBACK');
      console.error("LỖI SQL:", e.message);
      throw e;
    } finally {
      // QUAN TRỌNG: Phải giải phóng client sau khi dùng xong pool
      client.release(); 
    }
  };

  // 3. Các hàm bổ trợ khác
  const updateProduct = async (id, data) => {
    const { name, description, status, image_url } = data;
    const client = await db.pool.connect(); // Đảm bảo db.connect() đã hoạt động như mình sửa trước đó

    try {
      await client.query('BEGIN');

      // 1. Cập nhật thông tin chung sản phẩm
      await client.query(
        `UPDATE products SET name = $1, description = $2, status = $3, updated_at = NOW() WHERE id = $4`,
        [name, description, status, id]
      );

      // 2. Chỉ cập nhật ảnh nếu người dùng có upload ảnh mới
      if (image_url) {
        await client.query(
          `UPDATE product_variants 
          SET image_urls = ARRAY[$1]::text[], updated_at = NOW() 
          WHERE product_id = $2`,
          [image_url, id]
        );
      }

      await client.query('COMMIT');
      return { id, name };
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  };

  const deleteProduct = async (id) => {
    await db.query(`UPDATE products SET deleted_at = NOW() WHERE id = $1`, [id]);
  };
  // 1. Thêm biến thể lẻ
  const addVariant = async (productId, v) => {
    const query = `
      INSERT INTO product_variants (product_id, sku, size, color, price, stock, image_urls) 
      VALUES ($1, $2, $3, $4, $5, $6, $7) 
      RETURNING *`;
    const values = [productId, v.sku, v.size, v.color, v.price, v.stock, v.image_urls || []];
    const res = await db.query(query, values);
    return res.rows[0];
  };

  // 2. Cập nhật biến thể
  const updateVariant = async (variantId, v) => {
    const query = `
      UPDATE product_variants 
      SET sku = $1, size = $2, color = $3, price = $4, stock = $5, 
          image_urls = COALESCE($6, image_urls), -- Nếu không gửi ảnh mới thì giữ ảnh cũ
          updated_at = NOW()
      WHERE id = $7 
      RETURNING *`;
    const values = [v.sku, v.size, v.color, v.price, v.stock, v.image_urls, variantId];
    const res = await db.query(query, values);
    return res.rows[0];
  };

  // 3. Xóa biến thể
  const deleteVariant = async (variantId) => {
    await db.query(`DELETE FROM product_variants WHERE id = $1`, [variantId]);
  };

  const bulkImport = async (shop_id, products) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    let count = 0;

    for (const product of products) {
      // 1. Thêm sản phẩm vào bảng products
      const pRes = await client.query(
        `INSERT INTO products (shop_id, name, description, status) 
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [shop_id, product.name, product.description, product.status]
      );
      const productId = pRes.rows[0].id;

      // 2. Thêm danh sách biến thể tương ứng kèm mảng ảnh
      for (const v of product.variants) {
        await client.query(
          `INSERT INTO product_variants (product_id, sku, size, color, price, stock, image_urls) 
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [productId, v.sku, v.size, v.color, v.price, v.stock, v.image_urls || []]
        );
      }
      count++;
    }

    await client.query('COMMIT');
    return { count };
  } catch (e) {
    await client.query('ROLLBACK');
    console.error("Lỗi Repo bulkImport:", e.message);
    throw e;
  } finally {
    client.release();
  }
};

  module.exports = {
    getProductsWithVariants,
    createProduct,
    updateProduct,
    deleteProduct,
    addVariant,
    deleteVariant,
    updateVariant,
    bulkImport
  };