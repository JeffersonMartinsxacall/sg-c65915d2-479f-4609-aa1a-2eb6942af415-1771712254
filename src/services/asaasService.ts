export const asaasService = {
  async createPixPayment(
    amount: number,
    description: string,
    customerName: string,
    customerEmail: string,
    customerCpf: string
  ) {
    try {
      const response = await fetch("/api/asaas/create-pix", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          description,
          customerName,
          customerEmail,
          customerCpf,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error creating PIX payment:", error);
      return null;
    }
  },

  async createCreditCardPayment(
    amount: number,
    description: string,
    customerName: string,
    customerEmail: string,
    customerCpf: string,
    cardNumber: string,
    cardHolderName: string,
    expiryMonth: string,
    expiryYear: string,
    ccv: string
  ) {
    try {
      const response = await fetch("/api/asaas/create-card-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          description,
          customerName,
          customerEmail,
          customerCpf,
          cardNumber,
          cardHolderName,
          expiryMonth,
          expiryYear,
          ccv,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error creating card payment:", error);
      return null;
    }
  },

  async createBoleto(
    amount: number,
    description: string,
    customerName: string,
    customerEmail: string,
    customerCpf: string,
    dueDate: string
  ) {
    try {
      const response = await fetch("/api/asaas/create-boleto", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          description,
          customerName,
          customerEmail,
          customerCpf,
          dueDate,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error creating boleto:", error);
      return null;
    }
  },

  async getPaymentStatus(paymentId: string) {
    try {
      const response = await fetch(`/api/asaas/payment-status/${paymentId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error getting payment status:", error);
      return null;
    }
  },
};