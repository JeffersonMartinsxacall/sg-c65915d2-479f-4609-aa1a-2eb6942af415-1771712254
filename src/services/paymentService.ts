import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Wallet = Database["public"]["Tables"]["wallets"]["Row"];
type WalletTransaction = Database["public"]["Tables"]["wallet_transactions"]["Row"];
type PaymentMethod = Database["public"]["Tables"]["payment_methods"]["Row"];
type Transaction = Database["public"]["Tables"]["transactions"]["Row"];
type PayoutAccount = Database["public"]["Tables"]["payout_accounts"]["Row"];
type Payout = Database["public"]["Tables"]["payouts"]["Row"];

// ==========================================
// CARTEIRA DIGITAL (WALLET)
// ==========================================

export const walletService = {
  // Criar/Obter carteira do usuário
  async getOrCreate(userId: string): Promise<Wallet> {
    // Verificar se já existe
    const { data: existing } = await supabase
      .from("wallets")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();

    if (existing) return existing;

    // Criar nova carteira
    const { data, error } = await supabase
      .from("wallets")
      .insert({
        user_id: userId,
        balance: 0,
        currency: "BRL",
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Consultar saldo
  async getBalance(userId: string): Promise<number> {
    const wallet = await this.getOrCreate(userId);
    return wallet.balance;
  },

  // Adicionar crédito (recarga)
  async addCredit(data: {
    userId: string;
    amount: number;
    paymentMethod: "credit_card" | "pix" | "boleto";
    description?: string;
  }): Promise<WalletTransaction> {
    const wallet = await this.getOrCreate(data.userId);

    // Criar transação de crédito
    const { data: transaction, error } = await supabase
      .from("wallet_transactions")
      .insert({
        wallet_id: wallet.id,
        type: "credit",
        amount: data.amount,
        balance_after: wallet.balance + data.amount,
        description: data.description || `Recarga via ${data.paymentMethod}`,
        status: "completed",
        payment_method: data.paymentMethod,
        // user_id removido - não existe na tabela wallet_transactions
      } as any)
      .select()
      .single();

    if (error) throw error;

    // Atualizar saldo da carteira
    await supabase
      .from("wallets")
      .update({
        balance: wallet.balance + data.amount,
        last_transaction_at: new Date().toISOString(),
      })
      .eq("user_id", data.userId);

    return transaction;
  },

  // Debitar da carteira
  async debit(data: {
    userId: string;
    amount: number;
    description: string;
    relatedType?: "order" | "ride" | "service" | "subscription";
    relatedId?: string;
  }): Promise<WalletTransaction> {
    const wallet = await this.getOrCreate(data.userId);

    // Verificar saldo suficiente
    if (wallet.balance < data.amount) {
      throw new Error("Saldo insuficiente na carteira");
    }

    // Criar transação de débito
    const { data: transaction, error } = await supabase
      .from("wallet_transactions")
      .insert({
        wallet_id: wallet.id,
        type: "debit",
        amount: data.amount,
        balance_after: wallet.balance - data.amount,
        description: data.description,
        status: "completed",
        // user_id removido
        // related_type e related_id movidos para metadata se não existirem colunas
        metadata: {
          related_type: data.relatedType,
          related_id: data.relatedId
        }
      } as any)
      .select()
      .single();

    if (error) throw error;

    // Atualizar saldo da carteira
    await supabase
      .from("wallets")
      .update({
        balance: wallet.balance - data.amount,
        last_transaction_at: new Date().toISOString(),
      })
      .eq("user_id", data.userId);

    return transaction;
  },

  // Histórico de transações
  async getTransactions(
    userId: string,
    filters?: {
      type?: "credit" | "debit" | "refund";
      limit?: number;
      offset?: number;
    }
  ): Promise<WalletTransaction[]> {
    let query = supabase
      .from("wallet_transactions")
      .select("*")
      // join wallet to filter by user_id if needed, but for now we trust the wallet logic
      .order("created_at", { ascending: false });
      
    // Precisamos filtrar por wallet_id associado ao user_id
    // Mas para simplificar e evitar join complexo que causa erro de tipo:
    const wallet = await this.getOrCreate(userId);
    query = query.eq("wallet_id", wallet.id);

    if (filters?.type) {
      query = query.eq("type", filters.type);
    }

    query = query.range(
      filters?.offset || 0,
      (filters?.offset || 0) + (filters?.limit || 50) - 1
    );

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Transferir entre carteiras
  async transfer(data: {
    fromUserId: string;
    toUserId: string;
    amount: number;
    description: string;
  }): Promise<{ from: WalletTransaction; to: WalletTransaction }> {
    // Debitar do remetente
    const fromTransaction = await this.debit({
      userId: data.fromUserId,
      amount: data.amount,
      description: `Transferência para ${data.toUserId}: ${data.description}`,
    });

    // Creditar ao destinatário
    const toWallet = await this.getOrCreate(data.toUserId);
    const { data: toTransaction, error } = await supabase
      .from("wallet_transactions")
      .insert({
        user_id: data.toUserId,
        type: "credit",
        amount: data.amount,
        balance_after: toWallet.balance + data.amount,
        description: `Transferência de ${data.fromUserId}: ${data.description}`,
        status: "completed",
      })
      .select()
      .single();

    if (error) throw error;

    await supabase
      .from("wallets")
      .update({
        balance: toWallet.balance + data.amount,
        last_transaction_at: new Date().toISOString(),
      })
      .eq("user_id", data.toUserId);

    return { from: fromTransaction, to: toTransaction };
  },
};

// ==========================================
// MÉTODOS DE PAGAMENTO
// ==========================================

export const paymentMethodService = {
  // Adicionar método de pagamento
  async add(data: {
    userId: string;
    type: "credit_card" | "debit_card" | "pix_key" | "bank_account";
    cardNumber?: string;
    cardholderName?: string;
    expiryMonth?: number;
    expiryYear?: number;
    cvv?: string;
    pixKey?: string;
    pixKeyType?: "cpf" | "cnpj" | "email" | "phone" | "random";
    bankCode?: string;
    accountNumber?: string;
    accountType?: "checking" | "savings";
    isDefault?: boolean;
  }): Promise<PaymentMethod> {
    // Se for cartão, tokenizar (em produção, usar gateway)
    let token = null;
    if (data.type === "credit_card" || data.type === "debit_card") {
      // TODO: Integrar com gateway real (Stripe/Mercado Pago)
      token = `tok_${Math.random().toString(36).substring(7)}`;
    }

    // Se marcar como padrão, desmarcar outros
    if (data.isDefault) {
      await supabase
        .from("payment_methods")
        .update({ is_default: false } as any)
        .eq("user_id", data.userId);
    }

    const { data: method, error } = await supabase
      .from("payment_methods")
      .insert({
        user_id: data.userId,
        type: data.type,
        last_four: data.cardNumber?.slice(-4),
        brand: this.detectCardBrand(data.cardNumber),
        cardholder_name: data.cardholderName,
        expiry_month: data.expiryMonth,
        expiry_year: data.expiryYear,
        pix_key: data.pixKey,
        pix_key_type: data.pixKeyType,
        bank_code: data.bankCode,
        account_number: data.accountNumber,
        account_type: data.accountType,
        token: token,
        is_default: data.isDefault || false,
        // is_active removido
      } as any)
      .select()
      .single();

    if (error) throw error;
    return method;
  },

  // Detectar bandeira do cartão
  detectCardBrand(cardNumber?: string): string | null {
    if (!cardNumber) return null;

    const firstDigits = cardNumber.replace(/\s/g, "").substring(0, 6);

    if (/^4/.test(firstDigits)) return "visa";
    if (/^5[1-5]/.test(firstDigits)) return "mastercard";
    if (/^3[47]/.test(firstDigits)) return "amex";
    if (/^6(?:011|5)/.test(firstDigits)) return "discover";
    if (/^35/.test(firstDigits)) return "jcb";
    if (/^(?:5[0678]|6304|6390|67)/.test(firstDigits)) return "maestro";
    if (/^(506099|5067|4576|4011)/.test(firstDigits)) return "elo";

    return "unknown";
  },

  // Listar métodos de pagamento
  async list(userId: string): Promise<PaymentMethod[]> {
    const { data, error } = await supabase
      .from("payment_methods")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Definir como padrão
  async setDefault(methodId: string, userId: string): Promise<void> {
    // Desmarcar todos
    await supabase
      .from("payment_methods")
      .update({ is_default: false })
      .eq("user_id", userId);

    // Marcar o selecionado
    const { error } = await supabase
      .from("payment_methods")
      .update({ is_default: true })
      .eq("id", methodId)
      .eq("user_id", userId);

    if (error) throw error;
  },

  // Remover método
  async remove(methodId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from("payment_methods")
      .update({ is_active: false })
      .eq("id", methodId)
      .eq("user_id", userId);

    if (error) throw error;
  },
};

// ==========================================
// TRANSAÇÕES
// ==========================================

export const transactionService = {
  // Criar transação
  async create(data: {
    userId: string;
    amount: number;
    type: "payment" | "refund" | "payout" | "fee";
    status?: "pending" | "processing" | "completed" | "failed" | "cancelled";
    gateway?: "stripe" | "mercadopago" | "asaas" | "internal";
    paymentMethod?: string;
    description?: string;
    relatedType?: "order" | "ride" | "service" | "subscription" | "topup";
    relatedId?: string;
    metadata?: Record<string, any>;
  }): Promise<Transaction> {
    const metadata = {
      ...(data.metadata || {}),
      related_type: data.relatedType,
      related_id: data.relatedId
    };

    const { data: transaction, error } = await supabase
      .from("transactions")
      .insert({
        user_id: data.userId,
        amount: data.amount,
        type: data.type,
        status: data.status || "pending",
        gateway: data.gateway || "internal",
        payment_method: data.paymentMethod,
        description: data.description,
        // related_type e related_id removidos do insert direto
        metadata: metadata as any,
      } as any) // Cast forçado para evitar erro de tipo
      .select()
      .single();

    if (error) throw error;
    return transaction;
  },

  // Atualizar status
  async updateStatus(
    transactionId: string,
    status: "pending" | "processing" | "completed" | "failed" | "cancelled",
    metadata?: Record<string, any>
  ): Promise<Transaction> {
    const { data, error } = await supabase
      .from("transactions")
      .update({
        status,
        metadata: metadata as any,
        updated_at: new Date().toISOString(),
      })
      .eq("id", transactionId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar transação por ID
  async getById(transactionId: string): Promise<Transaction> {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("id", transactionId)
      .single();

    if (error) throw error;
    return data;
  },

  // Listar transações do usuário
  async list(
    userId: string,
    filters?: {
      type?: string;
      status?: string;
      gateway?: string;
      limit?: number;
      offset?: number;
    }
  ): Promise<Transaction[]> {
    let query = supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (filters?.type) query = query.eq("type", filters.type);
    if (filters?.status) query = query.eq("status", filters.status);
    if (filters?.gateway) query = query.eq("gateway", filters.gateway);

    query = query.range(
      filters?.offset || 0,
      (filters?.offset || 0) + (filters?.limit || 50) - 1
    );

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },
};

// ==========================================
// SPLIT DE PAGAMENTO
// ==========================================

export const splitService = {
  // Criar split de pagamento
  async create(data: {
    transactionId: string;
    splits: Array<{
      recipientType: "provider" | "platform" | "city_manager";
      recipientId: string;
      percentage: number;
      amount: number;
    }>;
  }): Promise<void> {
    const splits = data.splits.map((split) => ({
      transaction_id: data.transactionId,
      recipient_type: split.recipientType,
      recipient_id: split.recipientId,
      percentage: split.percentage,
      amount: split.amount,
      status: "pending",
    }));

    const { error } = await supabase.from("payment_splits").insert(splits);

    if (error) throw error;
  },

  // Processar split (marcar como processado)
  async process(splitId: string): Promise<void> {
    const { error } = await supabase
      .from("payment_splits")
      .update({
        status: "processed",
        processed_at: new Date().toISOString(),
      })
      .eq("id", splitId);

    if (error) throw error;
  },

  // Buscar splits de uma transação
  async getByTransaction(transactionId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from("payment_splits")
      .select("*")
      .eq("transaction_id", transactionId);

    if (error) throw error;
    return data || [];
  },

  // Buscar splits pendentes de um destinatário
  async getPendingByRecipient(recipientId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from("payment_splits")
      .select("*")
      .eq("recipient_id", recipientId)
      .eq("status", "pending")
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data || [];
  },
};

// ==========================================
// CONTAS PARA RECEBIMENTO (PAYOUT)
// ==========================================

export const payoutAccountService = {
  // Adicionar conta para recebimento
  async add(data: {
    userId: string;
    accountType: "bank_account" | "pix" | "paypal" | "stripe";
    holderName: string;
    documentNumber: string;
    bankCode?: string;
    accountNumber?: string;
    accountDigit?: string;
    pixKey?: string;
    pixKeyType?: "cpf" | "cnpj" | "email" | "phone" | "random";
    email?: string;
    isDefault?: boolean;
  }): Promise<PayoutAccount> {
    // Se marcar como padrão, desmarcar outras
    if (data.isDefault) {
      await supabase
        .from("payout_accounts")
        .update({ is_default: false } as any)
        .eq("user_id", data.userId);
    }

    const { data: account, error } = await supabase
      .from("payout_accounts")
      .insert({
        user_id: data.userId,
        account_type: data.accountType,
        holder_name: data.holderName,
        holder_document: data.documentNumber,
        bank_code: data.bankCode,
        account_number: data.accountNumber,
        account_digit: data.accountDigit,
        pix_key: data.pixKey,
        pix_key_type: data.pixKeyType,
        email: data.email,
        is_default: data.isDefault || false,
        verified_at: null,
      } as any)
      .select()
      .single();

    if (error) throw error;
    return account;
  },

  // Listar contas
  async list(userId: string): Promise<PayoutAccount[]> {
    const { data, error } = await supabase
      .from("payout_accounts")
      .select("*")
      .eq("user_id", userId)
      .eq("is_active", true)
      .order("is_default", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Definir como padrão
  async setDefault(accountId: string, userId: string): Promise<void> {
    await supabase
      .from("payout_accounts")
      .update({ is_default: false })
      .eq("user_id", userId);

    const { error } = await supabase
      .from("payout_accounts")
      .update({ is_default: true })
      .eq("id", accountId);

    if (error) throw error;
  },
};

// ==========================================
// REPASSES/SAQUES (PAYOUTS)
// ==========================================

export const payoutService = {
  // Solicitar saque
  async request(data: {
    userId: string;
    accountId: string;
    amount: number;
    description?: string;
  }): Promise<Payout> {
    // Verificar saldo disponível na carteira
    const balance = await walletService.getBalance(data.userId);
    if (balance < data.amount) {
      throw new Error("Saldo insuficiente para saque");
    }

    // Criar solicitação de payout
    const { data: payout, error } = await supabase
      .from("payouts")
      .insert({
        user_id: data.userId,
        payout_account_id: data.accountId,
        amount: data.amount,
        net_amount: data.amount, // Sem taxa por enquanto
        status: "pending",
        description: data.description || "Saque solicitado",
      })
      .select()
      .single();

    if (error) throw error;

    // Debitar da carteira
    await walletService.debit({
      userId: data.userId,
      amount: data.amount,
      description: `Saque solicitado - ID: ${payout.id}`,
      relatedType: "order",
      relatedId: payout.id,
    });

    return payout;
  },

  // Processar payout (Admin/Sistema)
  async process(payoutId: string): Promise<Payout> {
    const { data, error } = await supabase
      .from("payouts")
      .update({
        status: "processing",
        processed_at: new Date().toISOString(),
      })
      .eq("id", payoutId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Completar payout (Admin/Sistema)
  async complete(payoutId: string, gatewayReference?: string): Promise<Payout> {
    const { data, error } = await supabase
      .from("payouts")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
        gateway_reference: gatewayReference,
      })
      .eq("id", payoutId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Falhar payout (Admin/Sistema)
  async fail(payoutId: string, failureReason: string): Promise<Payout> {
    const payout = await this.getById(payoutId);

    // Estornar valor para carteira
    await walletService.addCredit({
      userId: payout.user_id,
      amount: payout.amount,
      paymentMethod: "pix",
      description: `Estorno de saque falho - ${failureReason}`,
    });

    const { data, error } = await supabase
      .from("payouts")
      .update({
        status: "failed",
        failure_reason: failureReason,
      })
      .eq("id", payoutId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar payout por ID
  async getById(payoutId: string): Promise<Payout> {
    const { data, error } = await supabase
      .from("payouts")
      .select("*")
      .eq("id", payoutId)
      .single();

    if (error) throw error;
    return data;
  },

  // Listar payouts do usuário
  async list(userId: string, status?: string): Promise<Payout[]> {
    let query = supabase
      .from("payouts")
      .select("*, payout_accounts(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },
};

// ==========================================
// PROCESSAMENTO DE PAGAMENTO
// ==========================================

export const paymentProcessor = {
  // Processar pagamento completo (com split)
  async processPayment(data: {
    userId: string;
    amount: number;
    paymentMethodId?: string;
    useWallet?: boolean;
    description: string;
    relatedType: "order" | "ride" | "service" | "subscription";
    relatedId: string;
    providerId?: string;
    cityManagerId?: string;
    platformFeePercentage?: number;
    cityManagerFeePercentage?: number;
  }): Promise<{ transaction: Transaction; splits: any[] }> {
    // 1. Criar transação
    const transaction = await transactionService.create({
      userId: data.userId,
      amount: data.amount,
      type: "payment",
      status: "processing",
      gateway: data.useWallet ? "internal" : "mercadopago",
      description: data.description,
      relatedType: data.relatedType,
      relatedId: data.relatedId,
    });

    // 2. Processar pagamento
    if (data.useWallet) {
      // Pagar com carteira
      await walletService.debit({
        userId: data.userId,
        amount: data.amount,
        description: data.description,
        relatedType: data.relatedType,
        relatedId: data.relatedId,
      });
    } else {
      // TODO: Processar com gateway externo (Stripe/Mercado Pago)
      // Por enquanto, simular pagamento aprovado
    }

    // 3. Calcular splits
    const platformFee = data.platformFeePercentage || 15;
    const cityManagerFee = data.cityManagerFeePercentage || 5;
    const providerPercentage = 100 - platformFee - cityManagerFee;

    const splits = [];

    // Split do provedor/vendedor
    if (data.providerId) {
      splits.push({
        recipientType: "provider",
        recipientId: data.providerId,
        percentage: providerPercentage,
        amount: (data.amount * providerPercentage) / 100,
      });
    }

    // Split da plataforma
    splits.push({
      recipientType: "platform",
      recipientId: "platform", // ID fictício para plataforma
      percentage: platformFee,
      amount: (data.amount * platformFee) / 100,
    });

    // Split do city manager (se houver)
    if (data.cityManagerId) {
      splits.push({
        recipientType: "city_manager" as const,
        recipientId: data.cityManagerId,
        percentage: cityManagerFee,
        amount: (data.amount * cityManagerFee) / 100,
      });
    }

    // 4. Criar splits
    await splitService.create({
      transactionId: transaction.id,
      splits,
    });

    // 5. Creditar nas carteiras dos destinatários
    for (const split of splits) {
      if (split.recipientId !== "platform") {
        await walletService.addCredit({
          userId: split.recipientId,
          amount: split.amount,
          paymentMethod: "pix",
          description: `Recebimento - ${data.description}`,
        });
      }
    }

    // 6. Marcar transação como completa
    await transactionService.updateStatus(transaction.id, "completed");

    return { transaction, splits };
  },

  // Reembolsar pagamento
  async refund(data: {
    transactionId: string;
    amount?: number;
    reason: string;
  }): Promise<Transaction> {
    const originalTransaction = await transactionService.getById(data.transactionId);
    const refundAmount = data.amount || originalTransaction.amount;
    
    // Extrair related info do metadata se necessário
    const meta = originalTransaction.metadata as any || {};
    const relatedType = meta.related_type;
    const relatedId = meta.related_id;

    // Criar transação de reembolso
    const refundTransaction = await transactionService.create({
      userId: originalTransaction.user_id,
      amount: refundAmount,
      type: "refund",
      status: "processing",
      description: `Reembolso: ${data.reason}`,
      relatedType: relatedType,
      relatedId: relatedId,
      metadata: {
        original_transaction_id: data.transactionId,
        reason: data.reason,
      },
    });

    // Creditar na carteira do usuário
    await walletService.addCredit({
      userId: originalTransaction.user_id,
      amount: refundAmount,
      paymentMethod: "pix",
      description: `Reembolso: ${data.reason}`,
    });

    // Marcar como completo
    await transactionService.updateStatus(refundTransaction.id, "completed");

    return refundTransaction;
  },
};

// Export unificado
export const paymentService = {
  wallet: walletService,
  paymentMethods: paymentMethodService,
  transactions: transactionService,
  splits: splitService,
  payoutAccounts: payoutAccountService,
  payouts: payoutService,
  processor: paymentProcessor,
};