const { listPendingOrders, keyCount } = require('../../lib/kv');
const { PRODUCTS } = require('../../lib/products');

function isAdmin(req) {
  return req.headers['x-admin-secret'] === process.env.ADMIN_SECRET;
}

module.exports = async function handler(req, res) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });

  if (req.method === 'GET') {
    // List pending orders
    const orders = await listPendingOrders();
    return res.json({ orders });
  }

  // GET /api/admin/orders?stock=1 — show key stock
  if (req.query.stock === '1') {
    const stock = {};
    for (const [id, product] of Object.entries(PRODUCTS)) {
      stock[id] = {};
      for (const plan of Object.keys(product.plans)) {
        stock[id][plan] = await keyCount(id, plan);
      }
    }
    return res.json({ stock });
  }

  return res.status(405).end();
};
