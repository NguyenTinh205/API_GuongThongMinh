const db = require("../../config/database");

const getProductsWithVariants = async () => {
  const query = `
    SELECT
      p.id AS product_id,
      p.name AS product_name,
      p.description,
      p.status,

      pv.id AS variant_id,
      pv.size,
      pv.color

    FROM products p
    LEFT JOIN product_variants pv 
      ON pv.product_id = p.id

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
        variants: [],
      });
    }

    if (row.variant_id) {
      map.get(row.product_id).variants.push({
        id: row.variant_id,
        size: row.size,
        color: row.color,
      });
    }

  }

  return Array.from(map.values());
};

module.exports = {
  getProductsWithVariants,
};