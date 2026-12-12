const { stripe, admin, SBUX_PAISE } = require('./_lib');

// Stripe signs the RAW body, so read the stream ourselves (don't touch req.body).
function rawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// Credits S-Bux for a paid one-time checkout. Safe to run twice: credit_sbux() is idempotent per session id.
async function creditPurchase(s) {
  const m = s.metadata || {};
  if (s.mode !== 'payment' || s.payment_status !== 'paid' || m.kind !== 'sbux') return;
  const amount = parseInt(m.sbux, 10);
  if (!m.user_id || !(amount > 0)) return;
  // Sanity check: the amount actually paid must match the S-Bux being credited.
  if (s.currency !== 'inr' || s.amount_total !== amount * SBUX_PAISE) {
    console.warn('S-Bux purchase amount mismatch', s.id);
    return;
  }
  const { error } = await admin.rpc('credit_sbux', { p_user: m.user_id, p_amount: amount, p_ref: s.id });
  if (error && error.code !== '23503') throw error;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  let event;
  try {
    const buf = await rawBody(req);
    event = stripe.webhooks.constructEvent(
      buf, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (e) {
    console.warn('bad webhook signature', e.message);
    return res.status(400).send('Bad signature');
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        await creditPurchase(event.data.object);
        break;
      default:
        break; // ignore everything else
    }
    return res.status(200).json({ received: true });
  } catch (e) {
    console.error('webhook handler failed', event.type, e);
    return res.status(500).send('Handler error'); // Stripe will retry
  }
};
