const { addKeys, keyCount } = require('../../lib/kv');
const { PRODUCTS } = require('../../lib/products');

function isAdmin(req) {
  return req.headers['x-admin-secret'] === process.env.ADMIN_SECRET;
}

// POST body: { productId, plan, keys: ["KEY1", "KEY2", ...] }
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });

  const { productId, plan, keys } = req.body ?? {};
  if (!productId || !plan || !Array.isArray(keys) || keys.length === 0) {
    return res.status(400).json({ error: 'Required: productId, plan, keys (array)' });
  }

  if (!PRODUCTS[productId]) return res.status(400).json({ error: 'Unknown product' });

  const added = await addKeys(productId, plan, keys.map(k => String(k).trim()).filter(Boolean));
  const remaining = await keyCount(productId, plan);

  return res.json({ success: true, added, remaining });
};
