-- ==========================================
-- CRIAR ENUMs PARA MÓDULO DE FARMÁCIA
-- ==========================================

-- ENUM para categoria de medicamento (classificação legal)
DO $$ BEGIN
  CREATE TYPE medication_category AS ENUM (
    'otc',           -- Over the counter (venda livre)
    'simple',        -- Receita simples (tarja vermelha sem retenção)
    'retention',     -- Receita com retenção (tarja vermelha com retenção)
    'controlled',    -- Receita azul (controlados)
    'special'        -- Receita amarela (entorpecentes)
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ENUM para status da receita digital
DO $$ BEGIN
  CREATE TYPE prescription_status AS ENUM (
    'pending',       -- Aguardando processamento OCR
    'processing',    -- OCR em andamento
    'awaiting_approval', -- Aguardando aprovação do farmacêutico
    'approved',      -- Aprovada pelo farmacêutico
    'rejected',      -- Rejeitada pelo farmacêutico
    'expired'        -- Expirada (mais de 30 dias)
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ENUM para status do pedido de farmácia
DO $$ BEGIN
  CREATE TYPE pharmacy_order_status AS ENUM (
    'pending_prescription', -- Aguardando aprovação da receita
    'pending_payment',      -- Aguardando pagamento
    'preparing',            -- Separando medicamentos
    'ready_pickup',         -- Pronto para retirada
    'out_for_delivery',     -- Saiu para entrega
    'delivered',            -- Entregue
    'cancelled'             -- Cancelado
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

COMMENT ON TYPE medication_category IS 'Classificação legal de medicamentos segundo ANVISA';
COMMENT ON TYPE prescription_status IS 'Status do processamento e validação da receita digital';
COMMENT ON TYPE pharmacy_order_status IS 'Status do pedido na farmácia';