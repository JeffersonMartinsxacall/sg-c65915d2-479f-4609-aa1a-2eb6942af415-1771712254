import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type TransactionInsert = Database["public"]["Tables"]["transactions"]["Insert"];
type PaymentMethod = Database["public"]["Tables"]["payment_methods"]["Row"];
type PaymentMethodInsert = Database["public"]["Tables"]["payment_methods"]["Insert"];
type Wallet = Database["public"]["Tables"]["wallets"]["Row"];

export const paymentService = {
  // ==================== PAYMENT METHODS ====================
  
  async getPaymentMethods(userId: string): Promise<PaymentMethod[]> {
    const { data, error } = await supabase
      .from("payment_methods")
      .select("*")
      .eq("user_id", userId)
      .order("is_default", { ascending: false });

    if (error) {
      console.error("Error fetching payment methods:", error);
      return [];
    }

    return data || [];
  },

  async addPaymentMethod(paymentMethod: PaymentMethodInsert): Promise<PaymentMethod | null> {
    const { data, error } = await supabase
      .from("payment_methods")
      .insert(paymentMethod)
      .select()
      .single();

    if (error) {
      console.error("Error adding payment method:", error);
      return null;
    }

    return data;
  },

  async setDefaultPaymentMethod(methodId: string, userId: string): Promise<boolean> {
    // Remove default from all methods
    await supabase
      .from("payment_methods")
      .update({ is_default: false })
      .eq("user_id", userId);

    // Set new default
    const { error } = await supabase
      .from("payment_methods")
      .update({ is_default: true })
      .eq("id", methodId);

    if (error) {
      console.error("Error setting default payment method:", error);
      return false;
    }

    return true;
  },

  async deletePaymentMethod(methodId: string): Promise<boolean> {
    const { error } = await supabase
      .from("payment_methods")
      .delete()
      .eq("id", methodId);

    if (error) {
      console.error("Error deleting payment method:", error);
      return false;
    }

    return true;
  },

  // ==================== TRANSACTIONS ====================

  async createTransaction(transaction: TransactionInsert): Promise<Transaction | null> {
    const netAmount = transaction.amount - (transaction.fee || 0);

    const { data, error } = await supabase
      .from("transactions")
      .insert({
        ...transaction,
        net_amount: netAmount,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating transaction:", error);
      return null;
    }

    return data;
  },

  async updateTransactionStatus(
    transactionId: string,
    status: string,
    gatewayTransactionId?: string
  ): Promise<boolean> {
    const updateData: any = { status, updated_at: new Date().toISOString() };
    if (gatewayTransactionId) {
      updateData.gateway_transaction_id = gatewayTransactionId;
    }

    const { error } = await supabase
      .from("transactions")
      .update(updateData)
      .eq("id", transactionId);

    if (error) {
      console.error("Error updating transaction:", error);
      return false;
    }

    return true;
  },

  async getUserTransactions(userId: string): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching transactions:", error);
      return [];
    }

    return data || [];
  },

  async getTransaction(transactionId: string): Promise<Transaction | null> {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", transactionId)
      .single();

    if (error) {
      console.error("Error fetching transaction:", error);
      return null;
    }

    return data;
  },

  // ==================== WALLET ====================

  async getOrCreateWallet(userId: string): Promise<Wallet | null> {
    // Try to get existing wallet
    const { data, error } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (data) return data;

    // Create new wallet if doesn't exist
    const { data: newWallet, error: createError } = await supabase
      .from("wallets")
      .insert({ user_id: userId, balance: 0 })
      .select()
      .single();

    if (createError) {
      console.error("Error creating wallet:", createError);
      return null;
    }

    return newWallet;
  },

  async getWalletBalance(userId: string): Promise<number> {
    const wallet = await this.getOrCreateWallet(userId);
    return wallet?.balance || 0;
  },

  async addWalletCredit(
    userId: string,
    amount: number,
    description: string,
    transactionId?: string
  ): Promise<boolean> {
    const wallet = await this.getOrCreateWallet(userId);
    if (!wallet) return false;

    const balanceBefore = wallet.balance;
    const balanceAfter = balanceBefore + amount;

    const { error } = await supabase
      .from("wallet_transactions")
      .insert({
        wallet_id: wallet.id,
        transaction_id: transactionId || null,
        type: "credit",
        amount,
        balance_before: balanceBefore,
        balance_after: balanceAfter,
        description,
      });

    if (error) {
      console.error("Error adding wallet credit:", error);
      return false;
    }

    return true;
  },

  async deductWalletBalance(
    userId: string,
    amount: number,
    description: string,
    transactionId?: string
  ): Promise<boolean> {
    const wallet = await this.getOrCreateWallet(userId);
    if (!wallet) return false;

    if (wallet.balance < amount) {
      console.error("Insufficient wallet balance");
      return false;
    }

    const balanceBefore = wallet.balance;
    const balanceAfter = balanceBefore - amount;

    const { error } = await supabase
      .from("wallet_transactions")
      .insert({
        wallet_id: wallet.id,
        transaction_id: transactionId || null,
        type: "debit",
        amount,
        balance_before: balanceBefore,
        balance_after: balanceAfter,
        description,
      });

    if (error) {
      console.error("Error deducting wallet balance:", error);
      return false;
    }

    return true;
  },

  // ==================== PAYMENT PROCESSING ====================

  async processPayment(
    userId: string,
    amount: number,
    paymentMethod: string,
    gateway: string,
    rideId?: string,
    orderId?: string
  ): Promise<{ success: boolean; transactionId?: string; error?: string }> {
    // Create transaction record
    const transaction = await this.createTransaction({
      user_id: userId,
      ride_id: rideId || null,
      order_id: orderId || null,
      gateway,
      amount,
      payment_method: paymentMethod,
      description: `Payment for ${rideId ? "ride" : "order"}`,
      currency: "BRL",
      fee: 0,
    });

    if (!transaction) {
      return { success: false, error: "Failed to create transaction" };
    }

    // Handle wallet payment
    if (paymentMethod === "wallet") {
      const success = await this.deductWalletBalance(
        userId,
        amount,
        `Payment for ${rideId ? "ride" : "order"}`,
        transaction.id
      );

      if (success) {
        await this.updateTransactionStatus(transaction.id, "completed");
        return { success: true, transactionId: transaction.id };
      } else {
        await this.updateTransactionStatus(transaction.id, "failed");
        return { success: false, error: "Insufficient wallet balance" };
      }
    }

    // For card/pix/boleto, we'll process through the gateway
    // This will be handled by the gateway-specific services
    return { success: true, transactionId: transaction.id };
  },

  // ==================== PAYMENT SPLITS ====================

  async createPaymentSplits(
    transactionId: string,
    splits: Array<{
      recipient_id: string;
      recipient_type: string;
      amount: number;
      percentage?: number;
    }>
  ): Promise<boolean> {
    const { error } = await supabase
      .from("payment_splits")
      .insert(
        splits.map((split) => ({
          transaction_id: transactionId,
          ...split,
        }))
      );

    if (error) {
      console.error("Error creating payment splits:", error);
      return false;
    }

    return true;
  },

  async processSplitPayments(transactionId: string): Promise<boolean> {
    const { data: splits, error } = await supabase
      .from("payment_splits")
      .select("*")
      .eq("transaction_id", transactionId)
      .eq("status", "pending");

    if (error || !splits) return false;

    for (const split of splits) {
      // Add credit to recipient's wallet
      await this.addWalletCredit(
        split.recipient_id,
        split.amount,
        `Commission from transaction ${transactionId}`
      );

      // Mark split as completed
      await supabase
        .from("payment_splits")
        .update({ status: "completed", processed_at: new Date().toISOString() })
        .eq("id", split.id);
    }

    return true;
  },
};