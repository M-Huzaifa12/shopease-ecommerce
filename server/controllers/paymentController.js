const Stripe = require('stripe');

// ─── CREATE PAYMENT INTENT ────────────────────────────────
const createPaymentIntent = async (req, res) => {
    try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const { amount } = req.body;

        if (!amount) {
            return res.status(400).json({ message: 'Amount is required' });
        }

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency: 'usd',
            automatic_payment_methods: { enabled: true },
        });

        res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── VERIFY PAYMENT ───────────────────────────────────────
const verifyPayment = async (req, res) => {
    try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const { paymentIntentId } = req.body;

        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status === 'succeeded') {
            res.json({
                success: true,
                paymentIntentId: paymentIntent.id,
                status: paymentIntent.status,
            });
        } else {
            res.status(400).json({
                success: false,
                message: `Payment status: ${paymentIntent.status}`,
            });
        }

    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createPaymentIntent, verifyPayment };