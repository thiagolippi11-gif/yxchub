// GET /api/admin/ventra-products
// Lists Ventra catalog so you can find SKU IDs to put in config/supplier-map.json

const { getProducts } = require('../../lib/ventra');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const secret = req.headers['x-admin-secret'];
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!process.env.VENTRA_API_KEY) {
    return res.status(503).json({ error: 'VENTRA_API_KEY not set in environment variables' });
  }

  try {
    const products = await getProducts();
    return res.json({ products });
  } catch (err) {
    console.error('Ventra catalog fetch failed:', err.message);
    return res.status(502).json({ error: err.message });
  }
};
