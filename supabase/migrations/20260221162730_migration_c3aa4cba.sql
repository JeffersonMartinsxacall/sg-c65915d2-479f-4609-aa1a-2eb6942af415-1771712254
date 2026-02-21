-- ==========================================
-- AJUSTES FINAIS NO MÓDULO DE VEÍCULOS
-- ==========================================

-- 1. Função para incrementar visualizações
CREATE OR REPLACE FUNCTION increment_listing_views(listing_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE vehicle_listings
  SET views_count = COALESCE(views_count, 0) + 1
  WHERE id = listing_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Garantir colunas Fipe na tabela listings
ALTER TABLE vehicle_listings 
ADD COLUMN IF NOT EXISTS fipe_price NUMERIC(12,2),
ADD COLUMN IF NOT EXISTS fipe_code TEXT,
ADD COLUMN IF NOT EXISTS fipe_difference_percent NUMERIC(5,2); -- Diferença % em relação à Fipe

-- 3. Garantir colunas de vistoria na tabela listings
ALTER TABLE vehicle_listings
ADD COLUMN IF NOT EXISTS inspection_status TEXT DEFAULT 'pending', -- pending, scheduled, completed, approved, rejected
ADD COLUMN IF NOT EXISTS inspection_score INTEGER;

-- 4. Criar índices para busca otimizada
CREATE INDEX IF NOT EXISTS idx_vehicle_listings_fipe_diff ON vehicle_listings(fipe_difference_percent);
CREATE INDEX IF NOT EXISTS idx_vehicle_listings_inspection ON vehicle_listings(inspection_status);

-- 5. Atualizar RLS para permitir visualização de contagem
GRANT EXECUTE ON FUNCTION increment_listing_views TO public;