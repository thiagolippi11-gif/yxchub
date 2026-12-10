const { Redis } = require('@upstash/redis');
// Vercel Marketplace injects KV_REST_API_* names; fall back to UPSTASH_ for local dev
const kv = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

// ─── Orders ──────────────────────────────────────────────────────────────────

async function createOrder(order) {
  const id = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const record = { ...order, id, createdAt: Date.now(), status: 'pending' };
  await kv.set(`order:${id}`, JSON.stringify(record), { ex: 60 * 60 * 24 * 30 });
  return record;
}

async function getOrder(id) {
  const raw = await kv.get(`order:${id}`);
  return raw ? JSON.parse(raw) : null;
}

async function updateOrder(id, patch) {
  const order = await getOrder(id);
  if (!order) throw new Error(`Order ${id} not found`);
  const updated = { ...order, ...patch, updatedAt: Date.now() };
  await kv.set(`order:${id}`, JSON.stringify(updated), { ex: 60 * 60 * 24 * 30 });
  return updated;
}

// Map payment provider ID → our order ID
async function linkPaymentToOrder(providerKey, orderId) {
  await kv.set(`payment:${providerKey}`, orderId, { ex: 60 * 60 * 24 * 7 });
}

async function getOrderByPayment(providerKey) {
  const orderId = await kv.get(`payment:${providerKey}`);
  return orderId ? getOrder(orderId) : null;
}

// ─── Key pools ───────────────────────────────────────────────────────────────

// Add keys for a product+plan (e.g. productId='rust-disconnect-external', plan='month')
async function addKeys(productId, plan, keys) {
  const listKey = `keys:${productId}:${plan}`;
  for (const k of keys) {
    await kv.rpush(listKey, k);
  }
  return keys.length;
}

// Pop and return one key (FIFO) — returns null if pool is empty
async function popKey(productId, plan) {
  const listKey = `keys:${productId}:${plan}`;
  return kv.lpop(listKey);
}

// Count remaining keys
async function keyCount(productId, plan) {
  const listKey = `keys:${productId}:${plan}`;
  return kv.llen(listKey);
}

// ─── Pending manual payments (CashApp / gift cards) ──────────────────────────

async function listPendingOrders() {
  const keys = await kv.keys('order:ord_*');
  const orders = await Promise.all(keys.map(k => kv.get(k).then(r => r ? JSON.parse(r) : null)));
  return orders.filter(o => o && (o.status === 'pending' || o.status === 'awaiting_confirm'));
}

module.exports = {
  createOrder, getOrder, updateOrder,
  linkPaymentToOrder, getOrderByPayment,
  addKeys, popKey, keyCount,
  listPendingOrders,
};
