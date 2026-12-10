const BASE = (process.env.VENTRA_API_BASE || 'https://panel.ventra.gg/api/v1').replace(/\/+$/, '');

function apiKey() {
  const k = process.env.VENTRA_API_KEY;
  if (!k) throw new Error('VENTRA_API_KEY not set');
  return k;
}

function headers() {
  return {
    'x-api-key': apiKey(),
    accept: 'application/json',
    'content-type': 'application/json',
  };
}

async function request(path, init = {}) {
  const url = `${BASE}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: { ...headers(), ...(init.headers || {}) },
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  if (!res.ok) throw new Error(`Ventra API ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

// List available products (run once to find your SKU IDs)
async function getProducts() {
  const path = process.env.VENTRA_CATALOG_PATH || '/products';
  return request(path);
}

// Auto-purchase one key for a given SKU and return { key, downloadLink }
async function purchaseKey(sku, orderId) {
  if (!process.env.VENTRA_API_KEY) throw new Error('VENTRA_API_KEY not set');
  const path = process.env.VENTRA_ORDER_PATH || '/order';
  const result = await request(path, {
    method: 'POST',
    headers: { 'idempotency-key': orderId },
    body: JSON.stringify({ product_id: sku, quantity: 1, reference: orderId }),
  });
  // Ventra may return key under different field names — covers common patterns
  const key =
    result.key || result.license || result.token ||
    result.data?.key || result.data?.license || result.data?.token;
  if (!key) throw new Error(`Ventra returned no key. Response: ${JSON.stringify(result)}`);
  const downloadLink =
    result.download_url || result.url ||
    result.data?.download_url || result.data?.url || null;
  return { key: String(key).trim(), downloadLink: downloadLink || null };
}

module.exports = { getProducts, purchaseKey };
