import { loadStripe, Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null>;

const getStripe = () => {
  if (!stripePromise) {
    const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!publishableKey) {
      console.error("Stripe publishable key not found");
      return null;
    }
    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
};

export const stripeService = {
  async createPaymentIntent(amount: number, currency: string = "brl") {
    try {
      const response = await fetch("/api/stripe/create-payment-intent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount, currency }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error creating payment intent:", error);
      return null;
    }
  },

  async confirmCardPayment(clientSecret: string, cardElement: any) {
    const stripe = await getStripe();
    if (!stripe) return null;

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
      },
    });

    return result;
  },

  async savePaymentMethod(paymentMethodId: string, userId: string) {
    try {
      const response = await fetch("/api/stripe/save-payment-method", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ paymentMethodId, userId }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error saving payment method:", error);
      return null;
    }
  },

  getStripe,
};