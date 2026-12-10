// YXCHUB Checkout — drop this script tag at the bottom of your page:
// <script src="checkout.js"></script>
// Set window.YXCHUB_API to your Vercel URL before this script loads.

(function () {
  const API = window.YXCHUB_API || '';

  // ─── Inject styles ──────────────────────────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    #yxc-modal-bg {
      position:fixed;inset:0;background:rgba(0,0,0,.85);backdrop-filter:blur(6px);
      z-index:9999;display:flex;align-items:center;justify-content:center;
      animation:yxc-fade .15s ease;
    }
    @keyframes yxc-fade{from{opacity:0}to{opacity:1}}
    #yxc-modal {
      background:#111;border:1px solid #2a2a2a;border-radius:16px;
      width:min(480px,96vw);max-height:90vh;overflow-y:auto;
      padding:28px;color:#fff;font-family:inherit;
    }
    #yxc-modal h2{margin:0 0 4px;font-size:1.25rem}
    #yxc-modal .yxc-sub{color:#888;font-size:.875rem;margin:0 0 20px}
    .yxc-plans{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;margin-bottom:16px}
    .yxc-plan{
      border:2px solid #2a2a2a;border-radius:10px;padding:12px 8px;text-align:center;
      cursor:pointer;transition:border-color .15s,background .15s;
    }
    .yxc-plan:hover{border-color:#666}
    .yxc-plan.selected{border-color:#7c3aed;background:#1a0030}
    .yxc-plan .yxc-plan-label{font-size:.75rem;color:#aaa;margin-bottom:4px}
    .yxc-plan .yxc-plan-price{font-size:1.1rem;font-weight:700}
    .yxc-methods{display:grid;gap:8px;margin-bottom:16px}
    .yxc-method{
      border:2px solid #2a2a2a;border-radius:10px;padding:14px 16px;cursor:pointer;
      display:flex;align-items:center;gap:12px;transition:border-color .15s;
    }
    .yxc-method:hover{border-color:#555}
    .yxc-method.selected{border-color:#7c3aed;background:#1a0030}
    .yxc-method-icon{font-size:1.4rem;width:28px;text-align:center}
    .yxc-method-info strong{display:block;font-size:.9rem}
    .yxc-method-info span{font-size:.75rem;color:#888}
    .yxc-field{margin-bottom:12px}
    .yxc-field label{display:block;font-size:.8rem;color:#aaa;margin-bottom:4px}
    .yxc-field input,.yxc-field select{
      width:100%;padding:10px 12px;background:#1a1a1a;border:1px solid #333;
      border-radius:8px;color:#fff;font-size:.9rem;box-sizing:border-box;
    }
    .yxc-field input:focus,.yxc-field select:focus{outline:none;border-color:#7c3aed}
    .yxc-btn{
      width:100%;padding:13px;border:none;border-radius:10px;cursor:pointer;
      font-size:1rem;font-weight:700;background:#7c3aed;color:#fff;
      transition:opacity .15s;margin-top:8px;
    }
    .yxc-btn:hover{opacity:.85}
    .yxc-btn:disabled{opacity:.4;cursor:not-allowed}
    .yxc-info-box{background:#1a1a1a;border:1px solid #2a2a2a;border-radius:10px;padding:14px;margin-bottom:16px;font-size:.875rem;line-height:1.6;color:#ccc}
    .yxc-info-box strong{color:#fff}
    .yxc-info-box code{background:#2a2a2a;padding:2px 6px;border-radius:4px;font-family:monospace;user-select:all;cursor:pointer}
    .yxc-status{text-align:center;padding:20px 0;font-size:.9rem;color:#aaa}
    .yxc-status .yxc-spinner{font-size:1.5rem;animation:yxc-spin 1s linear infinite;display:block;margin-bottom:8px}
    @keyframes yxc-spin{to{transform:rotate(360deg)}}
    .yxc-success{text-align:center;padding:16px 0}
    .yxc-success .yxc-check{font-size:3rem;margin-bottom:12px}
    .yxc-close{position:absolute;top:16px;right:20px;background:none;border:none;color:#666;font-size:1.3rem;cursor:pointer;padding:4px}
    .yxc-close:hover{color:#fff}
    #yxc-modal{position:relative}
    .yxc-step{display:none}.yxc-step.active{display:block}
    .yxc-err{color:#f87171;font-size:.8rem;margin-top:4px}
  `;
  document.head.appendChild(style);

  // ─── State ──────────────────────────────────────────────────────────────────
  let state = { productId: null, productName: null, plans: {}, plan: null, method: null, order: null };

  // ─── Open modal ─────────────────────────────────────────────────────────────
  window.yxcBuy = function (productId, productName, plansJson) {
    state = { productId, productName, plans: plansJson, plan: null, method: null, order: null };
    renderModal();
  };

  function renderModal() {
    document.getElementById('yxc-modal-bg')?.remove();

    const bg = document.createElement('div');
    bg.id = 'yxc-modal-bg';
    bg.innerHTML = `
      <div id="yxc-modal" role="dialog" aria-modal="true">
        <button class="yxc-close" onclick="document.getElementById('yxc-modal-bg').remove()">✕</button>

        <div id="yxc-step-plan" class="yxc-step active">
          <h2>${state.productName}</h2>
          <p class="yxc-sub">Choose your plan</p>
          <div class="yxc-plans" id="yxc-plans"></div>
          <div class="yxc-field">
            <label>Your Discord User ID <a href="https://support.discord.com/hc/en-us/articles/206346498" target="_blank" style="color:#7c3aed;font-size:.75rem">(how to find)</a></label>
            <input id="yxc-discord-id" type="text" placeholder="e.g. 123456789012345678" inputmode="numeric">
            <div class="yxc-err" id="yxc-discord-err"></div>
          </div>
          <button class="yxc-btn" onclick="yxcNextToMethod()">Continue →</button>
        </div>

        <div id="yxc-step-method" class="yxc-step">
          <h2>Choose payment method</h2>
          <p class="yxc-sub" id="yxc-method-sub"></p>
          <div class="yxc-methods">
            <div class="yxc-method" onclick="yxcSelectMethod('crypto')">
              <span class="yxc-method-icon">₿</span>
              <div class="yxc-method-info">
                <strong>Crypto</strong>
                <span>BTC · ETH · LTC · USDT · XMR — instant</span>
              </div>
            </div>
            <div class="yxc-method" onclick="yxcSelectMethod('cashapp')">
              <span class="yxc-method-icon">💚</span>
              <div class="yxc-method-info">
                <strong>CashApp</strong>
                <span>Send to our $Cashtag — 1–60 min</span>
              </div>
            </div>
            <div class="yxc-method" onclick="yxcSelectMethod('giftcard')">
              <span class="yxc-method-icon">🎁</span>
              <div class="yxc-method-info">
                <strong>Gift Card</strong>
                <span>Vanilla Visa · Amazon · Google Play</span>
              </div>
            </div>
          </div>
          <button class="yxc-btn" id="yxc-method-btn" disabled onclick="yxcCreateOrder()">Pay Now</button>
        </div>

        <div id="yxc-step-cashapp" class="yxc-step">
          <h2>Send via CashApp</h2>
          <div class="yxc-info-box" id="yxc-cashapp-info"></div>
          <div class="yxc-field">
            <label>Your CashApp username (e.g. $JohnDoe)</label>
            <input id="yxc-cashapp-user" type="text" placeholder="$YourUsername">
          </div>
          <button class="yxc-btn" onclick="yxcSubmitCashApp()">I've sent the payment →</button>
        </div>

        <div id="yxc-step-giftcard" class="yxc-step">
          <h2>Submit gift card</h2>
          <div class="yxc-info-box" id="yxc-gc-info"></div>
          <div class="yxc-field">
            <label>Card type</label>
            <select id="yxc-gc-type">
              <option>Vanilla Visa</option><option>Amazon</option>
              <option>Google Play</option><option>Apple</option><option>Other</option>
            </select>
          </div>
          <div class="yxc-field">
            <label>Card number</label>
            <input id="yxc-gc-num" type="text" placeholder="xxxx xxxx xxxx xxxx">
          </div>
          <div class="yxc-field">
            <label>PIN / Security code (if applicable)</label>
            <input id="yxc-gc-pin" type="text" placeholder="000">
          </div>
          <button class="yxc-btn" onclick="yxcSubmitGiftCard()">Submit card →</button>
        </div>

        <div id="yxc-step-loading" class="yxc-step">
          <div class="yxc-status">
            <span class="yxc-spinner">⏳</span>
            <span id="yxc-loading-msg">Processing…</span>
          </div>
        </div>

        <div id="yxc-step-success" class="yxc-step">
          <div class="yxc-success">
            <div class="yxc-check">✅</div>
            <h2 id="yxc-success-title">Payment received!</h2>
            <p id="yxc-success-msg"></p>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
    bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });

    // Render plan buttons
    const plansEl = document.getElementById('yxc-plans');
    for (const [key, p] of Object.entries(state.plans)) {
      const btn = document.createElement('div');
      btn.className = 'yxc-plan';
      btn.dataset.plan = key;
      btn.innerHTML = `<div class="yxc-plan-label">${p.label}</div><div class="yxc-plan-price">$${p.price}</div>`;
      btn.onclick = () => {
        document.querySelectorAll('.yxc-plan').forEach(el => el.classList.remove('selected'));
        btn.classList.add('selected');
        state.plan = key;
      };
      plansEl.appendChild(btn);
    }
  }

  window.yxcNextToMethod = function () {
    const discordId = document.getElementById('yxc-discord-id').value.trim();
    const errEl = document.getElementById('yxc-discord-err');
    if (!state.plan) { errEl.textContent = 'Please select a plan.'; return; }
    if (!/^\d{17,20}$/.test(discordId)) {
      errEl.textContent = 'Enter your numeric Discord user ID (17-20 digits).';
      return;
    }
    state.discordId = discordId;
    errEl.textContent = '';
    const price = state.plans[state.plan].price;
    document.getElementById('yxc-method-sub').textContent =
      `${state.plans[state.plan].label} · $${price}`;
    setStep('method');
  };

  window.yxcSelectMethod = function (method) {
    state.method = method;
    document.querySelectorAll('.yxc-method').forEach(el => el.classList.remove('selected'));
    document.querySelector(`.yxc-method[onclick*="${method}"]`)?.classList.add('selected');
    document.getElementById('yxc-method-btn').disabled = false;
  };

  window.yxcCreateOrder = async function () {
    setStep('loading');
    setLoadingMsg('Creating your order…');
    try {
      const res = await fetch(`${API}/api/create-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: state.productId,
          plan: state.plan,
          paymentMethod: state.method,
          discordId: state.discordId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server error');
      state.order = data;

      if (state.method === 'crypto') {
        // Redirect to NOWPayments hosted checkout
        window.location.href = data.invoiceUrl;
        return;
      }
      if (state.method === 'cashapp') {
        document.getElementById('yxc-cashapp-info').innerHTML =
          `Send exactly <strong>$${data.amount}</strong> to <strong><code onclick="navigator.clipboard.writeText('${data.cashtag}')">${data.cashtag}</code></strong><br>
           Include note: <strong><code onclick="navigator.clipboard.writeText('${data.note}')">${data.note}</code></strong><br>
           <small style="color:#888">Tap the codes to copy. After sending, enter your CashApp username below.</small>`;
        setStep('cashapp');
      }
      if (state.method === 'giftcard') {
        document.getElementById('yxc-gc-info').innerHTML =
          `Purchase a <strong>$${data.amount}</strong> gift card and enter the details below.`;
        setStep('giftcard');
      }
    } catch (e) {
      showError(e.message);
    }
  };

  window.yxcSubmitCashApp = async function () {
    const username = document.getElementById('yxc-cashapp-user').value.trim();
    if (!username) return alert('Enter your CashApp username');
    setStep('loading'); setLoadingMsg('Submitting payment…');
    try {
      const res = await fetch(`${API}/api/submit-cashapp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: state.order.orderId, cashappUsername: username }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSuccess('Payment submitted!', `Your order ID is ${state.order.orderId}.\nWe'll DM you on Discord once verified — usually within 1 hour.`);
    } catch (e) { showError(e.message); }
  };

  window.yxcSubmitGiftCard = async function () {
    const cardType = document.getElementById('yxc-gc-type').value;
    const cardNumber = document.getElementById('yxc-gc-num').value.trim();
    const cardPin = document.getElementById('yxc-gc-pin').value.trim();
    if (!cardNumber) return alert('Enter the card number');
    setStep('loading'); setLoadingMsg('Submitting gift card…');
    try {
      const res = await fetch(`${API}/api/submit-giftcard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: state.order.orderId, cardType, cardNumber, cardPin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showSuccess('Gift card submitted!', `Order ID: ${state.order.orderId}\nWe'll DM you on Discord once verified.`);
    } catch (e) { showError(e.message); }
  };

  function setStep(name) {
    document.querySelectorAll('.yxc-step').forEach(s => s.classList.remove('active'));
    document.getElementById(`yxc-step-${name}`)?.classList.add('active');
  }
  function setLoadingMsg(msg) { document.getElementById('yxc-loading-msg').textContent = msg; }
  function showSuccess(title, msg) {
    document.getElementById('yxc-success-title').textContent = title;
    document.getElementById('yxc-success-msg').textContent = msg;
    setStep('success');
  }
  function showError(msg) {
    setStep('method');
    alert(`Error: ${msg}`);
  }
})();
