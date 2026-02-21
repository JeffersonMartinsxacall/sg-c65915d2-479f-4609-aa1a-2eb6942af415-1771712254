-- ==========================================
-- SISTEMA DE NECESSIDADES ESPECIAIS E FRETE
-- ==========================================

-- 1. CRIAR ENUM PARA TIPOS DE NECESSIDADES ESPECIAIS
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'special_requirement_type') THEN
    CREATE TYPE special_requirement_type AS ENUM (
      'pet',              -- Transporte de pet
      'elderly',          -- Pessoa idosa
      'child',            -- Criança
      'pcd',              -- Pessoa com deficiência
      'vip',              -- Pessoa pública/VIP
      'pregnant',         -- Gestante
      'luggage'           -- Bagagem extra
    );
  END IF;
END $$;

-- 2. CRIAR ENUM PARA TIPOS DE FRETE
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'freight_type') THEN
    CREATE TYPE freight_type AS ENUM (
      'package',          -- Pacote/encomenda
      'small_move',       -- Mudança pequena (até 10m³)
      'medium_move',      -- Mudança média (10-30m³)
      'large_move',       -- Mudança grande (30m³+)
      'furniture',        -- Móveis específicos
      'appliance'         -- Eletrodomésticos
    );
  END IF;
END $$;

-- 3. CRIAR ENUM PARA STATUS DE FRETE
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'freight_status') THEN
    CREATE TYPE freight_status AS ENUM (
      'requested',        -- Solicitado
      'quoted',           -- Orçado
      'accepted',         -- Aceito pelo prestador
      'in_progress',      -- Em andamento
      'completed',        -- Concluído
      'cancelled'         -- Cancelado
    );
  END IF;
END $$;

-- 4. TABELA DE REQUISITOS ESPECIAIS PARA CORRIDAS
CREATE TABLE IF NOT EXISTS ride_special_requirements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  requirement_type special_requirement_type NOT NULL,
  
  -- Campos para PET
  pet_type VARCHAR(50),              -- "dog", "cat", "bird", etc
  pet_size VARCHAR(20),               -- "small", "medium", "large"
  pet_weight NUMERIC(5,2),            -- Peso em kg
  has_carrier BOOLEAN DEFAULT false,  -- Tem caixa de transporte?
  carrier_rental BOOLEAN DEFAULT false, -- Precisa alugar?
  pet_temperament TEXT,               -- "calm", "anxious", "aggressive"
  
  -- Campos para CRIANÇA
  child_age INTEGER,                  -- Idade em anos
  child_weight NUMERIC(5,2),          -- Peso em kg
  child_height NUMERIC(5,2),          -- Altura em cm
  needs_car_seat BOOLEAN DEFAULT true,
  car_seat_type VARCHAR(50),          -- "baby", "toddler", "booster"
  guardian_contact VARCHAR(20),       -- Telefone do responsável
  
  -- Campos para PCD
  disability_type VARCHAR(100),       -- Tipo de deficiência
  needs_wheelchair_access BOOLEAN DEFAULT false,
  needs_assistance BOOLEAN DEFAULT true,
  equipment_needed TEXT,              -- Equipamentos necessários
  
  -- Campos para VIP
  privacy_level VARCHAR(20),          -- "standard", "high", "maximum"
  security_needed BOOLEAN DEFAULT false,
  
  -- Campos para IDOSO
  mobility_issues BOOLEAN DEFAULT false,
  needs_extra_time BOOLEAN DEFAULT true,
  
  -- Campos para GESTANTE
  pregnancy_weeks INTEGER,            -- Semanas de gestação
  high_risk BOOLEAN DEFAULT false,
  
  -- Campos gerais
  special_notes TEXT,
  additional_fee NUMERIC(10,2) DEFAULT 0.00,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABELA DE SOLICITAÇÕES DE FRETE
CREATE TABLE IF NOT EXISTS freight_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_number VARCHAR(20) UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  driver_id UUID NULL REFERENCES profiles(id) ON DELETE SET NULL,
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  
  freight_type freight_type NOT NULL,
  vehicle_type vehicle_type NOT NULL, -- Tipo de veículo necessário
  
  -- Endereços
  pickup_address TEXT NOT NULL,
  pickup_latitude NUMERIC(10,8),
  pickup_longitude NUMERIC(11,8),
  pickup_floor INTEGER,               -- Andar de origem
  pickup_has_elevator BOOLEAN DEFAULT false,
  
  dropoff_address TEXT NOT NULL,
  dropoff_latitude NUMERIC(10,8),
  dropoff_longitude NUMERIC(11,8),
  dropoff_floor INTEGER,              -- Andar de destino
  dropoff_has_elevator BOOLEAN DEFAULT false,
  
  -- Detalhes da carga
  description TEXT NOT NULL,
  item_list JSONB,                    -- Lista de itens [{name, quantity, weight}]
  total_weight NUMERIC(10,2),         -- Peso total em kg
  total_volume NUMERIC(10,2),         -- Volume total em m³
  declared_value NUMERIC(12,2),       -- Valor declarado para seguro
  
  -- Dimensões (para pacotes)
  length_cm NUMERIC(10,2),
  width_cm NUMERIC(10,2),
  height_cm NUMERIC(10,2),
  
  -- Serviços adicionais
  needs_helpers BOOLEAN DEFAULT false,
  helpers_count INTEGER DEFAULT 0,    -- Quantidade de ajudantes
  needs_disassembly BOOLEAN DEFAULT false,
  needs_assembly BOOLEAN DEFAULT false,
  needs_packaging BOOLEAN DEFAULT false,
  is_fragile BOOLEAN DEFAULT false,
  
  -- Agendamento
  scheduled_date TIMESTAMP WITH TIME ZONE,
  estimated_duration INTEGER,         -- Duração estimada em minutos
  
  -- Preços
  estimated_distance NUMERIC(10,2),
  base_price NUMERIC(10,2),
  helper_fee NUMERIC(10,2) DEFAULT 0.00,
  service_fee NUMERIC(10,2) DEFAULT 0.00,
  insurance_fee NUMERIC(10,2) DEFAULT 0.00,
  estimated_price NUMERIC(10,2),
  final_price NUMERIC(10,2),
  
  -- Status e pagamento
  status freight_status DEFAULT 'requested',
  payment_method TEXT DEFAULT 'cash',
  
  -- Observações e fotos
  special_instructions TEXT,
  photos TEXT[],                      -- URLs das fotos dos itens
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE
);

-- 6. ATUALIZAR TABELA VEHICLES COM CAPACIDADES ESPECIAIS
ALTER TABLE vehicles 
  ADD COLUMN IF NOT EXISTS has_pet_equipment BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_child_seat BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS has_wheelchair_access BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_vip_approved BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS max_cargo_weight NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS max_cargo_volume NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS has_cargo_helpers BOOLEAN DEFAULT false;

-- 7. ATUALIZAR TABELA PROFILES COM CERTIFICAÇÕES
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS certifications JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_pet_certified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_child_certified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_pcd_certified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_vip_approved BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS freight_experience_years INTEGER DEFAULT 0;

-- 8. CRIAR ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_ride_special_requirements_ride ON ride_special_requirements(ride_id);
CREATE INDEX IF NOT EXISTS idx_ride_special_requirements_type ON ride_special_requirements(requirement_type);
CREATE INDEX IF NOT EXISTS idx_freight_requests_customer ON freight_requests(customer_id);
CREATE INDEX IF NOT EXISTS idx_freight_requests_driver ON freight_requests(driver_id);
CREATE INDEX IF NOT EXISTS idx_freight_requests_status ON freight_requests(status);
CREATE INDEX IF NOT EXISTS idx_freight_requests_type ON freight_requests(freight_type);
CREATE INDEX IF NOT EXISTS idx_vehicles_special_features ON vehicles(has_pet_equipment, has_child_seat, has_wheelchair_access);

-- 9. FUNÇÃO PARA GERAR NÚMERO DE FRETE
CREATE OR REPLACE FUNCTION generate_freight_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  exists_check BOOLEAN;
BEGIN
  LOOP
    new_number := 'FR' || LPAD(FLOOR(RANDOM() * 999999)::TEXT, 6, '0');
    SELECT EXISTS(SELECT 1 FROM freight_requests WHERE request_number = new_number) INTO exists_check;
    EXIT WHEN NOT exists_check;
  END LOOP;
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- 10. TRIGGER PARA AUTO-GERAR NÚMERO DO FRETE
CREATE OR REPLACE FUNCTION set_freight_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.request_number IS NULL THEN
    NEW.request_number := generate_freight_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_freight_number ON freight_requests;
CREATE TRIGGER trigger_set_freight_number
  BEFORE INSERT ON freight_requests
  FOR EACH ROW
  EXECUTE FUNCTION set_freight_number();

-- 11. FUNÇÃO PARA CALCULAR PREÇO DE FRETE
CREATE OR REPLACE FUNCTION calculate_freight_price(
  freight_type_param freight_type,
  distance_km_param NUMERIC,
  volume_m3_param NUMERIC,
  weight_kg_param NUMERIC,
  helpers_count_param INTEGER DEFAULT 0,
  needs_disassembly_param BOOLEAN DEFAULT false,
  needs_assembly_param BOOLEAN DEFAULT false,
  needs_packaging_param BOOLEAN DEFAULT false,
  insurance_value_param NUMERIC DEFAULT 0
)
RETURNS NUMERIC AS $$
DECLARE
  base_price NUMERIC := 0;
  distance_fee NUMERIC := 0;
  volume_fee NUMERIC := 0;
  helper_fee NUMERIC := 0;
  service_fee NUMERIC := 0;
  insurance_fee NUMERIC := 0;
  total_price NUMERIC := 0;
  min_fare NUMERIC := 0;
BEGIN
  -- Preços base por tipo de frete
  CASE freight_type_param
    WHEN 'package' THEN
      base_price := 10.00;
      distance_fee := distance_km_param * 1.50;
      min_fare := 15.00;
    WHEN 'small_move' THEN
      base_price := 80.00;
      distance_fee := distance_km_param * 5.00;
      volume_fee := volume_m3_param * 10.00;
      min_fare := 150.00;
    WHEN 'medium_move' THEN
      base_price := 200.00;
      distance_fee := distance_km_param * 8.00;
      volume_fee := volume_m3_param * 15.00;
      min_fare := 400.00;
    WHEN 'large_move' THEN
      base_price := 500.00;
      distance_fee := distance_km_param * 12.00;
      volume_fee := volume_m3_param * 20.00;
      min_fare := 800.00;
    WHEN 'furniture' THEN
      base_price := 50.00;
      distance_fee := distance_km_param * 4.00;
      min_fare := 80.00;
    WHEN 'appliance' THEN
      base_price := 60.00;
      distance_fee := distance_km_param * 4.50;
      min_fare := 90.00;
  END CASE;
  
  -- Taxas de ajudantes
  helper_fee := helpers_count_param * 50.00;
  
  -- Taxas de serviços adicionais
  IF needs_disassembly_param THEN
    service_fee := service_fee + 30.00;
  END IF;
  
  IF needs_assembly_param THEN
    service_fee := service_fee + 40.00;
  END IF;
  
  IF needs_packaging_param THEN
    service_fee := service_fee + volume_m3_param * 5.00;
  END IF;
  
  -- Seguro (1% do valor declarado)
  IF insurance_value_param > 0 THEN
    insurance_fee := insurance_value_param * 0.01;
  END IF;
  
  -- Calcular total
  total_price := base_price + distance_fee + volume_fee + helper_fee + service_fee + insurance_fee;
  
  -- Garantir tarifa mínima
  IF total_price < min_fare THEN
    total_price := min_fare;
  END IF;
  
  RETURN ROUND(total_price, 2);
END;
$$ LANGUAGE plpgsql;

-- 12. POLÍTICAS RLS PARA REQUISITOS ESPECIAIS
ALTER TABLE ride_special_requirements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their ride requirements"
  ON ride_special_requirements FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM rides
      WHERE rides.id = ride_special_requirements.ride_id
      AND (rides.customer_id = auth.uid() OR rides.driver_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert their ride requirements"
  ON ride_special_requirements FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rides
      WHERE rides.id = ride_special_requirements.ride_id
      AND rides.customer_id = auth.uid()
    )
  );

-- 13. POLÍTICAS RLS PARA FREIGHT REQUESTS
ALTER TABLE freight_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their freight requests"
  ON freight_requests FOR SELECT
  USING (customer_id = auth.uid() OR driver_id = auth.uid());

CREATE POLICY "Users can create freight requests"
  ON freight_requests FOR INSERT
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Users can update their pending requests"
  ON freight_requests FOR UPDATE
  USING (customer_id = auth.uid() AND status = 'requested');

CREATE POLICY "Drivers can update accepted requests"
  ON freight_requests FOR UPDATE
  USING (driver_id = auth.uid() AND status IN ('accepted', 'in_progress'));