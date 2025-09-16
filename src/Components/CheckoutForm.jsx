import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import axios from 'axios';
import { useState } from 'react';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { Bounce, toast } from 'react-toastify';
import './CheckoutForm.css';

export default function CheckoutForm({ clientSecret, totalPrice, setNextPage, totalQuantity }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    const cardElement = elements.getElement(CardElement);

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
      },
    });

    if (stripeError) {
      setError(stripeError.message);
      setSuccess(null);
      toast.error(`❌ Payment failed: ${stripeError.message}`, {
        position: 'bottom-left',
        autoClose: 3000,
        theme: 'colored',
        transition: Bounce,
      });
    } else {
      setSuccess(`✅ Payment succeeded! PaymentIntent ID: ${paymentIntent.id}`);
      const payload = {
        paymentIntent: paymentIntent.id,
        paymentStatus: 'success',
      };

      try {
        await axios.post('http://localhost:2000/api/update-payment-intent', payload, {
          headers: { Authorization: token },
        });

        toast.success('🎉 Product Ordered Successfully! Shop More >', {
          position: 'bottom-left',
          autoClose: 3000,
          theme: 'light',
          transition: Bounce,
        });

        setError(null);
        setNextPage(false);
        navigate('/product');
      } catch (error) {
        console.error(error);
        toast.error('❌ Failed to update payment status.', {
          position: 'bottom-left',
          autoClose: 3000,
          theme: 'colored',
          transition: Bounce,
        });
      }
    }
  };

  const handleBack = () => {
    setNextPage(false);
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
     
        <Card.Body className="p-4 shadow-lg" style={{ width: '100%', maxWidth: '800px' }}>
          <h3 className="text-center mb-4">Payment</h3>
          <h4 className="text-center mb-2">Total Amount: ₹{totalPrice}</h4>
          <h4 className="text-center mb-4">Total Items: {totalQuantity}</h4>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Card Details</Form.Label>
              <CardElement className="form-control" />
            </Form.Group>

            <Button type="submit" variant="primary" disabled={!stripe} className="w-100 mb-2">
              Pay
            </Button>
          </Form>

          {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
          {success && <Alert variant="success" className="mt-3">{success}</Alert>}

          <Button variant="secondary" onClick={handleBack} className="w-100 mt-3">
            Back
          </Button>
        </Card.Body>
    </div>
  );
}
