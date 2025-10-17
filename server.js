// backend/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const YOUR_DOMAIN = process.env.YOUR_DOMAIN || 'http://localhost:4242';

app.post('/create-checkout-session', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: 'Example Product' },
            unit_amount: 2000, // $20.00 in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: YOUR_DOMAIN + '/success.html',
      cancel_url: YOUR_DOMAIN + '/cancel.html',
    });

    // If called from fetch/ajax (application/json), return JSON { url }
    const contentType = (req.headers['content-type'] || '').toLowerCase();
    if (contentType.includes('application/json') || req.xhr) {
      return res.json({ url: session.url });
    }

    // Otherwise redirect (form POST scenario)
    res.redirect(303, session.url);
  } catch (err) {
    console.error('create-checkout-session error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/success.html', (req, res) => res.send('Payment succeeded'));
app.get('/cancel.html', (req, res) => res.send('Payment canceled'));

const PORT = process.env.PORT || 4242;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));