const crypto = require('crypto');
const { getOrderByPayment, updateOrder } = require('../../lib/kv');
const { deliverOrder } = require('../../lib/deliver');

// NOWPayments signs webhooks with HMAC-SHA512 using your IPN secret
function verifySignature(body, receivedSig) {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!secret) return true; // Skip if not configured (dev mode)

  // NOWPayments sorts the payload keys alphabetically before signing
  const sorted = JSON.stringify(
    Object.fromEntries(Object.entries(body).sort(([a], [b]) => a.localeCompare(b)))
  );
  const expected = crypto.createHmac('sha512', secret).update(sorted).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(receivedSig || ''));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const sig = req.headers['x-nowpayments-sig'];
  if (!verifySignature(req.body, sig)) {
    console.error('NOWPayments: invalid signature');
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const { payment_id, payment_status, order_id } = req.body;

  // NOWPayments statuses: waiting → confirming → confirmed → finished → failed → expired
  const paid = payment_status === 'finished' || payment_status === 'confirmed';
  if (!paid) {
    // Acknowledge non-final statuses without delivering
    await updateOrder(order_id, { cryptoStatus: payment_status }).catch(() => {});
    return res.json({ received: true, action: 'none' });
  }

  // Look up order by our order_id (we passed it as order_id when creating the invoice)
  let order;
  try {
    const { getOrder } = require('../../lib/kv');
    order = await getOrder(order_id);
  } catch {}

  if (!order) {
    console.error('NOWPayments webhook: order not found', order_id);
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.status === 'delivered') {
    return res.json({ received: true, action: 'already_delivered' });
  }

  await updateOrder(order.id, {
    status: 'paid',
    cryptoPaymentId: payment_id,
    cryptoStatus: payment_status,
    paidAt: Date.now(),
  });

  const result = await deliverOrder({ ...order, status: 'paid' });
  return res.json({ received: true, action: 'delivered', ...result });
};
