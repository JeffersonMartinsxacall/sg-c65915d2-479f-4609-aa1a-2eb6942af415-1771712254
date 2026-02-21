-- ==========================================
-- SISTEMA DE PAGAMENTOS - TABELAS COMPLEMENTARES
-- Criar apenas as tabelas que faltam
-- ==========================================

-- Tabela: payout_accounts (Contas para Recebimento)
CREATE TABLE IF NOT EXISTS payout_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Tipo de Conta
  account_type TEXT NOT NULL CHECK (account_type IN ('bank_account', 'pix', 'digital_wallet')),
  
  -- Dados Bancários
  bank_name TEXT,
  bank_code TEXT,
  account_type_detail TEXT CHECK (account_type_detail IN ('checking', 'savings')),
  branch_number TEXT,
  account_number TEXT,
  account_digit TEXT,
  
  -- PIX
  pix_key_type TEXT CHECK (pix_key_type IN ('cpf', 'cnpj', 'email', 'phone', 'random')),
  pix_key TEXT,
  
  -- Dados do Titular
  holder_name TEXT NOT NULL,
  holder_document TEXT NOT NULL, -- CPF ou CNPJ
  holder_document_type TEXT NOT NULL CHECK (holder_document_type IN ('cpf', 'cnpj')),
  
  -- Status
  is_verified BOOLEAN DEFAULT false,
  is_default BOOLEAN DEFAULT false,
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_notes TEXT,
  verified_at TIMESTAMPTZ,
  
  -- Metadata
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_payout_accounts_user ON payout_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_payout_accounts_status ON payout_accounts(verification_status);

-- RLS
ALTER TABLE payout_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their payout accounts"
  ON payout_accounts FOR ALL
  USING (auth.uid() = user_id);

-- ==========================================

-- Tabela: payouts (Repasses/Saques)
CREATE TABLE IF NOT EXISTS payouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  payout_account_id UUID REFERENCES payout_accounts(id) ON DELETE SET NULL,
  
  -- Valores
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  fee NUMERIC(10,2) DEFAULT 0 CHECK (fee >= 0),
  net_amount NUMERIC(10,2) NOT NULL, -- amount - fee
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  
  -- Gateway
  gateway TEXT CHECK (gateway IN ('stripe', 'mercado_pago', 'asaas', 'manual')),
  gateway_payout_id TEXT,
  gateway_response JSONB,
  
  -- Tipo
  payout_type TEXT DEFAULT 'manual' CHECK (payout_type IN ('manual', 'automatic', 'scheduled')),
  
  -- Datas
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  
  -- Metadata
  description TEXT,
  failure_reason TEXT,
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_payouts_user ON payouts(user_id);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payouts(status);
CREATE INDEX IF NOT EXISTS idx_payouts_gateway ON payouts(gateway, gateway_payout_id);

-- RLS
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their payouts"
  ON payouts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can request payouts"
  ON payouts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can update payouts"
  ON payouts FOR UPDATE
  USING (true);

-- ==========================================

-- Tabela: payment_gateway_logs (Logs de Gateway)
CREATE TABLE IF NOT EXISTS payment_gateway_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Referências
  transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
  payout_id UUID REFERENCES payouts(id) ON DELETE CASCADE,
  
  -- Gateway
  gateway TEXT NOT NULL,
  operation TEXT NOT NULL, -- 'charge', 'refund', 'payout', 'webhook'
  
  -- Request/Response
  request_payload JSONB,
  response_payload JSONB,
  
  -- Status
  http_status INTEGER,
  success BOOLEAN,
  error_code TEXT,
  error_message TEXT,
  
  -- Timing
  duration_ms INTEGER,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_gateway_logs_transaction ON payment_gateway_logs(transaction_id);
CREATE INDEX IF NOT EXISTS idx_gateway_logs_payout ON payment_gateway_logs(payout_id);
CREATE INDEX IF NOT EXISTS idx_gateway_logs_gateway ON payment_gateway_logs(gateway);
CREATE INDEX IF NOT EXISTS idx_gateway_logs_created ON payment_gateway_logs(created_at DESC);

-- RLS
ALTER TABLE payment_gateway_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only system can manage gateway logs"
  ON payment_gateway_logs FOR ALL
  USING (true);

-- ==========================================

-- Comentários
COMMENT ON TABLE payout_accounts IS '💳 Contas bancárias e PIX para recebimento';
COMMENT ON TABLE payouts IS '💸 Repasses e saques de valores';
COMMENT ON TABLE payment_gateway_logs IS '📝 Logs de comunicação com gateways';