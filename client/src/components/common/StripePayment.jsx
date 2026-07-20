import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const StripePayment = ({ clientSecret, onSuccess, onError }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setLoading(true);
        try {
            const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                },
            });

            if (error) {
                onError(error.message);
            } else if (paymentIntent.status === 'succeeded') {
                onSuccess(paymentIntent.id);
            }
        } catch (err) {
            onError('Payment failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div style={styles.cardBox}>
                <CardElement
                    options={{
                        style: {
                            base: {
                                fontSize: '16px',
                                color: '#333',
                                '::placeholder': { color: '#aaa' },
                            },
                            invalid: { color: '#e94560' },
                        },
                    }}
                />
            </div>

            <p style={styles.testNote}>
                🧪 Test card: <strong>4242 4242 4242 4242</strong> · Any future date · Any CVC
            </p>

            <button
                type="submit"
                disabled={!stripe || loading}
                style={loading ? { ...styles.payBtn, opacity: 0.7 } : styles.payBtn}
            >
                {loading ? 'Processing...' : 'Pay Now'}
            </button>
        </form>
    );
};

const styles = {
    cardBox: {
        border: '1px solid #ddd',
        borderRadius: '8px',
        padding: '1rem',
        marginBottom: '1rem',
        background: '#fff',
    },
    testNote: {
        fontSize: '0.82rem',
        color: '#888',
        marginBottom: '1rem',
        background: '#f9f9f9',
        padding: '0.5rem 0.75rem',
        borderRadius: '6px',
    },
    payBtn: {
        width: '100%',
        padding: '0.85rem',
        background: '#635bff',
        color: '#fff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
    },
};

export default StripePayment;