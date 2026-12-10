const { getOrder, updateOrder } = require('../../lib/kv');
const { deliverOrder } = require('../../lib/deliver');

function isAdmin(req) {
  return req.headers['x-admin-secret'] === process.env.ADMIN_SECRET;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!isAdmin(req)) return res.status(401).json({ error: 'Unauthorized' });

  const { orderId } = req.body ?? {};
  if (!orderId) return res.status(400).json({ error: 'Missing orderId' });

  const order = await getOrder(orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (order.status === 'delivered') {
    return res.json({ success: true, message: 'Already delivered' });
  }

  await updateOrder(orderId, { status: 'paid', paidAt: Date.now(), approvedByAdmin: true });
  const result = await deliverOrder({ ...order, status: 'paid' });

  return res.json({ success: true, ...result });
};
