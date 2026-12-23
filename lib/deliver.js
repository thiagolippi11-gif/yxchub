const { popKey, updateOrder } = require('./kv');

const DISCORD_API = 'https://discord.com/api/v10';

// ─── Discord DM delivery ──────────────────────────────────────────────────────

async function sendDiscordDM(userId, content) {
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!token) throw new Error('DISCORD_BOT_TOKEN not set');

  // Open or reuse a DM channel
  const dmRes = await fetch(`${DISCORD_API}/users/@me/channels`, {
    method: 'POST',
    headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipient_id: userId }),
  });
  if (!dmRes.ok) {
    const err = await dmRes.text();
    throw new Error(`Discord DM channel error: ${err}`);
  }
  const channel = await dmRes.json();

  const msgRes = await fetch(`${DISCORD_API}/channels/${channel.id}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  if (!msgRes.ok) {
    const err = await msgRes.text();
    throw new Error(`Discord message error: ${err}`);
  }
  return msgRes.json();
}

// ─── Log sale to a Discord channel (optional) ────────────────────────────────

async function logSale(order) {
  const channelId = process.env.DISCORD_LOG_CHANNEL_ID;
  const token = process.env.DISCORD_BOT_TOKEN;
  if (!channelId || !token) return;

  const content = [
    `✅ **New Sale** — \`${order.id}\``,
    `Product: **${order.productId}** (${order.plan})`,
    `Method: ${order.paymentMethod}`,
    `Amount: $${order.amount}`,
    `Discord: <@${order.discordId}>`,
  ].join('\n');

  await fetch(`${DISCORD_API}/channels/${channelId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
}

// ─── Main delivery function ───────────────────────────────────────────────────

async function deliverOrder(order) {
  if (!order.discordId) throw new Error('No Discord ID on order');

  // Take one key from the pool you filled with /api/admin/add-keys
  const key = await popKey(order.productId, order.plan);

  if (!key) {
    // No stock anywhere — notify customer and alert admin
    await sendDiscordDM(
      order.discordId,
      `⚠️ **YXCHUB** — Your order **${order.id}** is confirmed but we're currently out of stock for **${order.productName}**.\nWe'll deliver your key within 24 hours. Sorry for the wait!`
    );
    await updateOrder(order.id, { status: 'paid_no_stock', deliveredAt: Date.now() });

    const channelId = process.env.DISCORD_LOG_CHANNEL_ID;
    const token = process.env.DISCORD_BOT_TOKEN;
    if (channelId && token) {
      await fetch(`${DISCORD_API}/channels/${channelId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: `🚨 **OUT OF STOCK** — Order \`${order.id}\` paid but no keys left for \`${order.productId}:${order.plan}\`` }),
      });
    }
    return { delivered: false, reason: 'out_of_stock' };
  }

  // ── Deliver to customer via Discord DM ───────────────────────────────────
  const messageParts = [
    `🎉 **Thank you for your purchase — YXCHUB**`,
    ``,
    `**Product:** ${order.productName}`,
    `**Plan:** ${order.plan}`,
    `**Order ID:** \`${order.id}\``,
    ``,
    `**Your License Key:**`,
    `\`\`\`${key}\`\`\``,
  ];

  messageParts.push(``, `Need help? Open a ticket at https://discord.gg/XWV4sQSTh`);

  await sendDiscordDM(order.discordId, messageParts.join('\n'));
  await updateOrder(order.id, {
    status: 'delivered',
    deliveredKey: key,
    deliveredAt: Date.now(),
  });
  await logSale(order);

  return { delivered: true, key };
}

module.exports = { deliverOrder, sendDiscordDM };
