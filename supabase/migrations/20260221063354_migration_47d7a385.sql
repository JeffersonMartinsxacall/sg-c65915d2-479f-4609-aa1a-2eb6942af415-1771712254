ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS gateway VARCHAR(20),
ADD COLUMN IF NOT EXISTS gateway_transaction_id TEXT,
ADD COLUMN IF NOT EXISTS fee DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS net_amount DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS currency VARCHAR(3) DEFAULT 'BRL',
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Atualizar registros existentes para ter valores padrão
UPDATE transactions 
SET gateway = 'manual', 
    net_amount = amount 
WHERE gateway IS NULL;