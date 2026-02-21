export const mercadoPagoService = {
  async initMercadoPago() {
    const publicKey = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY;
    if (!publicKey) {
      console.error("MercadoPago public key not found");
      return null;
    }

    // Load MercadoPago SDK
    if (typeof window !== "undefined" && !(window as any).MercadoPago) {
      const script = document.createElement("script");
      script.src = "https://sdk.mercadopago.com/js/v2";
      script.async = true;
      document.body.appendChild(script);

      await new Promise((resolve) => {
        script.onload = resolve;
      });
    }

    if ((window as any).MercadoPago) {
      const mp = new (window as any).MercadoPago(publicKey);
      return mp;
    }

    return null;
  },

  async createPixPayment(amount: number, description: string, userEmail: string) {
    try {
      const response = await fetch("/api/mercadopago/create-pix", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount, description, userEmail }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error creating PIX payment:", error);
      return null;
    }
  },

  async createCardPayment(
    amount: number,
    description: string,
    cardToken: string,
    installments: number
  ) {
    try {
      const response = await fetch("/api/mercadopago/create-card-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount, description, cardToken, installments }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error creating card payment:", error);
      return null;
    }
  },

  async getPaymentStatus(paymentId: string) {
    try {
      const response = await fetch(`/api/mercadopago/payment-status/${paymentId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error getting payment status:", error);
      return null;
    }
  },
};