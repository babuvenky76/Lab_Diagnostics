// Payment service stub (Stripe integration placeholder)
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');

async function createPaymentIntent(amount, currency = 'inr') {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('stripe not configured');
  const pi = await stripe.paymentIntents.create({ amount, currency });
  return pi;
}

module.exports = { createPaymentIntent };
