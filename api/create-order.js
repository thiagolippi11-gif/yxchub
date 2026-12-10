const { createOrder, linkPaymentToOrder } = require('../lib/kv');
const { PRODUCTS } = require('../lib/products');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { productId, plan, paymentMethod, discordId } = req.body ?? {};

  // Validate
  if (!productId || !plan || !paymentMethod || !discordId) {
    return res.status(400).json({ error: 'Missing required fields: productId, plan, paymentMethod, discordId' });
  }
  const product = PRODUCTS[productId];
  if (!product) return res.status(400).json({ error: 'Unknown product' });
  const planData = product.plans[plan];
  if (!planData) return res.status(400).json({ error: 'Unknown plan for this product' });

  if (!['crypto', 'cashapp', 'giftcard'].includes(paymentMethod)) {
    return res.status(400).json({ error: 'Invalid paymentMethod. Use: crypto, cashapp, giftcard' });
  }

  const order = await createOrder({
    productId,
    productName: product.name,
    plan,
    amount: planData.price,
    paymentMethod,
    discordId: String(discordId),
  });

  // ─── Crypto via NOWPayments ──────────────────────────────────────────────
  if (paymentMethod === 'crypto') {
    const npKey = process.env.NOWPAYMENTS_API_KEY;
    if (!npKey) return res.status(500).json({ error: 'Crypto payments not configured' });

    const ipnUrl = `${process.env.SITE_URL}/api/webhook/nowpayments`;

    const npRes = await fetch('https://api.nowpayments.io/v1/invoice', {
      method: 'POST',
      headers: { 'x-api-key': npKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        price_amount: planData.price,
        price_currency: 'usd',
        order_id: order.id,
        order_description: `${product.name} — ${planData.label}`,
        ipn_callback_url: ipnUrl,
        success_url: `${process.env.SITE_URL}/order-success?id=${order.id}`,
        cancel_url: `${process.env.SITE_URL}/`,
      }),
    });

    if (!npRes.ok) {
      const err = await npRes.text();
      console.error('NOWPayments error:', err);
      return res.status(502).json({ error: 'Failed to create crypto invoice' });
    }

    const invoice = await npRes.json();
    await linkPaymentToOrder(`np_${invoice.id}`, order.id);

    return res.json({
      orderId: order.id,
      paymentMethod: 'crypto',
      invoiceUrl: invoice.invoice_url,
      invoiceId: invoice.id,
      amount: planData.price,
    });
  }

  // ─── CashApp ─────────────────────────────────────────────────────────────
  if (paymentMethod === 'cashapp') {
    const cashtag = process.env.CASHAPP_CASHTAG || '$yvngoperator';
    return res.json({
      orderId: order.id,
      paymentMethod: 'cashapp',
      cashtag,
      amount: planData.price,
      note: `YXCHUB ${order.id}`,
      instructions: `Send exactly $${planData.price} to ${cashtag} with note: YXCHUB ${order.id}\nThen submit your CashApp username below so we can verify.`,
      submitUrl: `${process.env.SITE_URL}/api/submit-cashapp?orderId=${order.id}`,
    });
  }

  // ─── Gift card ───────────────────────────────────────────────────────────
  if (paymentMethod === 'giftcard') {
    return res.json({
      orderId: order.id,
      paymentMethod: 'giftcard',
      amount: planData.price,
      instructions: `Purchase a $${planData.price} gift card (Vanilla Visa, Amazon, Google Play, etc.) and submit the card number + PIN below.`,
      submitUrl: `${process.env.SITE_URL}/api/submit-giftcard?orderId=${order.id}`,
    });
  }
};
