const { getOrder } = require('../lib/kv');

module.exports = async function handler(req, res) {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing order id' });

  const order = await getOrder(id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  // Return only safe fields (not the delivered key)
  return res.json({
    id: order.id,
    status: order.status,
    productName: order.productName,
    plan: order.plan,
    amount: order.amount,
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt,
    paidAt: order.paidAt || null,
    deliveredAt: order.deliveredAt || null,
  });
};
