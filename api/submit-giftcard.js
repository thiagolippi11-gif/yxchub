const { getOrder, updateOrder } = require('../lib/kv');

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const orderId = req.query.orderId || req.body?.orderId;
  const { cardType, cardNumber, cardPin } = req.body ?? {};

  if (!orderId || !cardType || !cardNumber) {
    return res.status(400).json({ error: 'Missing orderId, cardType, or cardNumber' });
  }

  const order = await getOrder(orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status !== 'pending') {
    return res.status(409).json({ error: `Order already in status: ${order.status}` });
  }

  await updateOrder(orderId, {
    status: 'awaiting_confirm',
    giftCard: { type: cardType, number: cardNumber, pin: cardPin || '' },
    submittedAt: Date.now(),
  });

  const token = process.env.DISCORD_BOT_TOKEN;
  const channelId = process.env.DISCORD_LOG_CHANNEL_ID;
  if (token && channelId) {
    const msg = [
      `🎁 **Gift Card Submitted** — awaiting verification`,
      `Order: \`${orderId}\``,
      `Product: ${order.productName} (${order.plan}) — $${order.amount}`,
      `Card Type: ${cardType}`,
      `Card Number: \`${cardNumber}\``,
      `PIN: \`${cardPin || 'N/A'}\``,
      `Discord: <@${order.discordId}>`,
    ].join('\n');

    await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: msg }),
    });
  }

  return res.json({
    success: true,
    message: 'Gift card submitted. You will receive your product via Discord DM once verified (usually within 1 hour).',
    orderId,
  });
};
