const { getOrder, updateOrder } = require('../lib/kv');

// Customer submits their CashApp username after sending payment
// Admin then verifies and approves via /api/admin/approve-order
module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const orderId = req.query.orderId || req.body?.orderId;
  const { cashappUsername, transactionNote } = req.body ?? {};

  if (!orderId || !cashappUsername) {
    return res.status(400).json({ error: 'Missing orderId or cashappUsername' });
  }

  const order = await getOrder(orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.status !== 'pending') {
    return res.status(409).json({ error: `Order already in status: ${order.status}` });
  }

  await updateOrder(orderId, {
    status: 'awaiting_confirm',
    cashappUsername,
    transactionNote: transactionNote || '',
    submittedAt: Date.now(),
  });

  // Notify admin channel
  const token = process.env.DISCORD_BOT_TOKEN;
  const channelId = process.env.DISCORD_LOG_CHANNEL_ID;
  if (token && channelId) {
    const msg = [
      `💰 **CashApp Payment Submitted** — awaiting verification`,
      `Order: \`${orderId}\``,
      `Product: ${order.productName} (${order.plan}) — $${order.amount}`,
      `CashApp: **${cashappUsername}**`,
      `Note sent: ${transactionNote || '(none provided)'}`,
      `Discord: <@${order.discordId}>`,
      ``,
      `To approve: POST /api/admin/approve-order with \`{"orderId":"${orderId}"}\``,
    ].join('\n');

    await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: msg }),
    });
  }

  return res.json({
    success: true,
    message: 'Payment submitted. You will receive your product via Discord DM once verified (usually within 1 hour).',
    orderId,
  });
};
