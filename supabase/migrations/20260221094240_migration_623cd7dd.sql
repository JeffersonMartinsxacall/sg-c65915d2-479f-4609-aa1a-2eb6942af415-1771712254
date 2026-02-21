-- Criar tabela de categorias de veículos para rides com preços dinâmicos
CREATE TABLE IF NOT EXISTS ride_vehicle_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  vehicle_type vehicle_type NOT NULL,
  description TEXT,
  icon_emoji VARCHAR(10) DEFAULT '🚗',
  base_price NUMERIC(10,2) NOT NULL DEFAULT 5.00,
  price_per_km NUMERIC(10,2) NOT NULL DEFAULT 2.00,
  price_per_minute NUMERIC(10,2) NOT NULL DEFAULT 0.50,
  minimum_fare NUMERIC(10,2) NOT NULL DEFAULT 8.00,
  surge_multiplier NUMERIC(3,2) DEFAULT 1.00,
  speed_factor NUMERIC(3,2) DEFAULT 1.00,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir categorias padrão
INSERT INTO ride_vehicle_categories (name, display_name, vehicle_type, description, icon_emoji, base_price, price_per_km, price_per_minute, minimum_fare, speed_factor, display_order) VALUES
('moto_economy', 'Moto', 'motorcycle', 'Rápido e econômico. Ideal para trajetos curtos.', '🏍️', 3.50, 1.50, 0.30, 6.00, 1.30, 1),
('moto_premium', 'Moto Premium', 'motorcycle', 'Moto de alta cilindrada com conforto extra.', '🏍️', 5.00, 2.00, 0.40, 8.00, 1.30, 2),
('car_economy', 'Carro Econômico', 'car', 'Carro confortável com ótimo custo-benefício.', '🚗', 5.00, 2.50, 0.50, 10.00, 1.00, 3),
('car_comfort', 'Carro Confort', 'car', 'Carros mais espaçosos e confortáveis.', '🚙', 7.00, 3.00, 0.60, 12.00, 1.00, 4),
('car_premium', 'Carro Premium', 'car', 'Carros de luxo para quem busca excelência.', '✨', 10.00, 4.00, 0.80, 15.00, 1.00, 5);

-- Adicionar coluna ride_category_id na tabela rides para rastrear categoria escolhida
ALTER TABLE rides ADD COLUMN IF NOT EXISTS ride_category_id UUID REFERENCES ride_vehicle_categories(id);

-- Criar índice para performance
CREATE INDEX IF NOT EXISTS idx_rides_category ON rides(ride_category_id);

-- Adicionar RLS para leitura pública das categorias
ALTER TABLE ride_vehicle_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active ride categories" ON ride_vehicle_categories
  FOR SELECT USING (is_active = true);

-- Função para calcular preço de corrida dinamicamente
CREATE OR REPLACE FUNCTION calculate_ride_price(
  category_id_param UUID,
  distance_km NUMERIC,
  duration_minutes INTEGER,
  surge_multiplier_param NUMERIC DEFAULT 1.0
) RETURNS NUMERIC AS $$
DECLARE
  category_record RECORD;
  base_fare NUMERIC;
  distance_fare NUMERIC;
  time_fare NUMERIC;
  total_price NUMERIC;
BEGIN
  -- Buscar categoria
  SELECT * INTO category_record FROM ride_vehicle_categories WHERE id = category_id_param;
  
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  
  -- Calcular tarifas
  base_fare := category_record.base_price;
  distance_fare := distance_km * category_record.price_per_km;
  time_fare := duration_minutes * category_record.price_per_minute;
  
  -- Total com surge pricing
  total_price := (base_fare + distance_fare + time_fare) * surge_multiplier_param * category_record.surge_multiplier;
  
  -- Aplicar tarifa mínima
  IF total_price < category_record.minimum_fare THEN
    total_price := category_record.minimum_fare;
  END IF;
  
  RETURN ROUND(total_price, 2);
END;
$$ LANGUAGE plpgsql;