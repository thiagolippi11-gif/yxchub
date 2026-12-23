# YXCHUB Backend Setup Guide

## What was built

```
api/
  create-order.js          ← customer hits this to start checkout
  order-status.js          ← frontend polls this
  submit-cashapp.js        ← customer submits their CashApp username
  submit-giftcard.js       ← customer submits gift card details
  webhook/
    nowpayments.js         ← crypto auto-delivery (fires when crypto arrives)
  admin/
    add-keys.js            ← you add product keys here
    approve-order.js       ← you approve CashApp/gift card orders
    orders.js              ← you view pending orders + stock levels
lib/
  products.js              ← product catalog & prices (edit this)
  kv.js                    ← database helpers
  deliver.js               ← Discord DM delivery logic
checkout.js                ← checkout popup, not connected yet
site/                      ← the website
vercel.json
package.json
.env.example               ← copy to .env.local and fill in
```

---

## Step 1 — Get your accounts

| Service | URL | What for |
|---|---|---|
| Vercel | vercel.com | Hosting + database |
| NOWPayments | nowpayments.io | Crypto payments |
| Discord | discord.com/developers | Bot token for DM delivery |

---

## Step 2 — Set up Vercel KV (database)

1. Push this folder to a GitHub repo
2. Go to vercel.com → Import your repo
3. Dashboard → Storage → Create Database → KV
4. Link it to your project → it auto-adds the env vars

---

## Step 3 — Create a Discord Bot

1. discord.com/developers → New Application → Bot
2. Click **Reset Token** → copy your bot token
3. Enable **Message Content Intent** and **Server Members Intent**
4. Invite the bot to your server:
   `https://discord.com/oauth2/authorize?client_id=YOUR_APP_ID&permissions=2048&scope=bot`
   (2048 = Send Messages permission)
5. Add the token to your Vercel env as `DISCORD_BOT_TOKEN`

---

## Step 4 — Set up NOWPayments (crypto)

1. Sign up at nowpayments.io (no KYC required for basic)
2. Dashboard → Settings → API Keys → Generate key → copy to `NOWPAYMENTS_API_KEY`
3. Dashboard → Settings → IPN → Set your IPN callback URL to:
   `https://your-vercel-url.vercel.app/api/webhook/nowpayments`
4. Copy the IPN secret to `NOWPAYMENTS_IPN_SECRET`

---

## Step 5 — Add all env vars to Vercel

Go to Vercel → Your Project → Settings → Environment Variables and add:

```
NOWPAYMENTS_API_KEY=...
NOWPAYMENTS_IPN_SECRET=...
DISCORD_BOT_TOKEN=...
DISCORD_LOG_CHANNEL_ID=...  (your #sales or #orders channel ID)
CASHAPP_CASHTAG=$YourCashtag
ADMIN_SECRET=<random 32+ char string>
SITE_URL=https://your-project.vercel.app
```

---

## Step 6 — Add your product keys

After deploying, use this curl command to add keys for each product:

```bash
curl -X POST https://your-url.vercel.app/api/admin/add-keys \
  -H "Content-Type: application/json" \
  -H "x-admin-secret: YOUR_ADMIN_SECRET" \
  -d '{
    "productId": "windows-tune-up",
    "plan": "lifetime",
    "keys": ["KEY-AAAA-BBBB-CCCC", "KEY-DDDD-EEEE-FFFF"]
  }'
```

Product IDs match the keys in `lib/products.js`.

---

## Step 7: Edit the site

- Words, games, products, status and partner terms: `site/content.mjs`
- Look and animations: `site/static/style.css` and `site/static/app.js`
- Page layouts: `site/build.mjs`
- Line artwork for each game: `site/art.mjs`

Run `npm run build` to create the pages in `public/`. Vercel does this for you on every push.

`checkout.js` is the old checkout popup. No page loads it yet. Connect it when the first pack has a price in `lib/products.js`.

---

## Approving CashApp / Gift Card orders

When a customer submits payment, you get a Discord notification in your log channel.

To deliver their product:

```bash
curl -X POST https://your-url.vercel.app/api/admin/approve-order \
  -H "Content-Type: application/json" \
  -H "x-admin-secret: YOUR_ADMIN_SECRET" \
  -d '{"orderId": "ord_1234567890_abc123"}'
```

This instantly DMs the customer their key.

---

## Check stock levels

```bash
curl "https://your-url.vercel.app/api/admin/orders?stock=1" \
  -H "x-admin-secret: YOUR_ADMIN_SECRET"
```

---

## Flow summary

| Payment | Auto? | Time |
|---|---|---|
| Crypto (NOWPayments) | ✅ Fully auto | 1–10 min (blockchain confirms) |
| CashApp | ⚠️ Manual approve | You check + approve |
| Gift Card | ⚠️ Manual approve | You check + approve |

All 3 deliver instantly to Discord DM once confirmed.
