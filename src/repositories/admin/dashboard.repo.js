const pool = require("../../config/database");

const getDashboardSummary = async (shopId) => {
  // Thêm điều kiện WHERE shop_id = $1
  const totalProductsQuery = `SELECT COUNT(*)::int AS total FROM products WHERE shop_id = $1 AND deleted_at IS NULL`;
  
  const needVariantsQuery = `
    SELECT COUNT(p.id)::int AS total FROM products p
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE p.shop_id = $1 AND pv.id IS NULL AND p.deleted_at IS NULL`;

  const kiosksQuery = `
    SELECT 
      COUNT(*)::int as total,
      COUNT(*) FILTER (WHERE status = 'active' AND last_active > NOW() - INTERVAL '5 minutes')::int as online
    FROM kiosks WHERE shop_id = $1`;

  const usersQuery = `SELECT COUNT(*)::int AS total FROM shop_users WHERE shop_id = $1`;

  const [products, variants, kiosks, users] = await Promise.all([
    pool.query(totalProductsQuery, [shopId]),
    pool.query(needVariantsQuery, [shopId]),
    pool.query(kiosksQuery, [shopId]),
    pool.query(usersQuery, [shopId])
  ]);

  return {
    total_products: products.rows[0].total,
    need_variants: variants.rows[0].total,
    kiosks_online: kiosks.rows[0].online,
    total_kiosks: kiosks.rows[0].total,
    total_users: users.rows[0].total
  };
};

module.exports = { getDashboardSummary };