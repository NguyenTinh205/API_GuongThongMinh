const pool = require("../../config/database");

const getDashboardSummary = async () => {
  const totalProductsQuery = `
    SELECT COUNT(*)::int AS total_products
    FROM products
    WHERE deleted_at IS NULL
  `;

  const needVariantsQuery = `
    SELECT COUNT(*)::int AS need_variants
    FROM products p
    LEFT JOIN product_variants pv ON pv.product_id = p.id
    WHERE pv.id IS NULL
      AND p.deleted_at IS NULL
  `;

  const kiosksQuery = `
    SELECT
      COUNT(*) FILTER (WHERE status = 'active')::int AS kiosks_online,
      COUNT(*)::int AS total_kiosks
    FROM kiosks
  `;

  const usersQuery = `
    SELECT COUNT(*)::int AS total_users
    FROM users
  `;

  const [
    totalProductsResult,
    needVariantsResult,
    kiosksResult,
    usersResult
  ] = await Promise.all([
    pool.query(totalProductsQuery),
    pool.query(needVariantsQuery),
    pool.query(kiosksQuery),
    pool.query(usersQuery)
  ]);

  return {
    total_products: totalProductsResult.rows[0].total_products,
    need_variants: needVariantsResult.rows[0].need_variants,
    kiosks_online: kiosksResult.rows[0].kiosks_online,
    total_kiosks: kiosksResult.rows[0].total_kiosks,
    total_users: usersResult.rows[0].total_users
  };
};

module.exports = {
  getDashboardSummary
};