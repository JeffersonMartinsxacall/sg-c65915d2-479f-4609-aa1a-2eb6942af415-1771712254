-- 1. Atualizar ENUM vehicle_type (PostgreSQL não permite adicionar valores facilmente em transação, então vamos criar um novo tipo ou usar check constraint se falhar, mas o supabase permite ALTER TYPE)
ALTER TYPE vehicle_type ADD VALUE IF NOT EXISTS 'van';
ALTER TYPE vehicle_type ADD VALUE IF NOT EXISTS 'small_truck';
ALTER TYPE vehicle_type ADD VALUE IF NOT EXISTS 'truck';
ALTER TYPE vehicle_type ADD VALUE IF NOT EXISTS 'truck_crane';

-- 2. Criar tabela freight_items que faltou
CREATE TABLE IF NOT EXISTS freight_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  freight_id UUID NOT NULL REFERENCES freight_requests(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  description TEXT,
  weight_kg NUMERIC(10,2),
  volume_m3 NUMERIC(10,2),
  width_cm NUMERIC(10,2),
  height_cm NUMERIC(10,2),
  depth_cm NUMERIC(10,2),
  is_fragile BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Adicionar coluna freight_id em transactions
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS freight_id UUID REFERENCES freight_requests(id) ON DELETE SET NULL;

-- 4. Habilitar RLS para freight_items
ALTER TABLE freight_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view items of their freights" ON freight_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM freight_requests 
      WHERE freight_requests.id = freight_items.freight_id 
      AND (freight_requests.customer_id = auth.uid() OR freight_requests.driver_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert items to their freights" ON freight_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM freight_requests 
      WHERE freight_requests.id = freight_items.freight_id 
      AND freight_requests.customer_id = auth.uid()
    )
  );