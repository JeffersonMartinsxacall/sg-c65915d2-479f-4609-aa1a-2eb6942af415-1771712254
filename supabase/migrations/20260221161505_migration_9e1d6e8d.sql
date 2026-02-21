-- ==========================================
-- CRIAR TABELAS FALTANTES DO MÓDULO DE VEÍCULOS
-- ==========================================

-- Tabela de Agendamento de Test Drives
CREATE TABLE IF NOT EXISTS vehicle_test_drives (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID REFERENCES profiles(id),
  scheduled_datetime TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')),
  pickup_location TEXT,
  notes TEXT,
  seller_notes TEXT,
  confirmed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Aluguéis
CREATE TABLE IF NOT EXISTS vehicle_rentals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  renter_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES profiles(id),
  
  -- Período
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  pickup_datetime TIMESTAMPTZ,
  return_datetime TIMESTAMPTZ,
  
  -- Localização
  pickup_location TEXT,
  return_location TEXT,
  
  -- Valores
  daily_rate NUMERIC(10,2) NOT NULL,
  total_days INTEGER NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  insurance_fee NUMERIC(10,2) DEFAULT 0,
  delivery_fee NUMERIC(10,2) DEFAULT 0,
  total_amount NUMERIC(10,2) NOT NULL,
  
  -- Caução
  deposit_amount NUMERIC(10,2) DEFAULT 0,
  deposit_paid BOOLEAN DEFAULT FALSE,
  deposit_returned BOOLEAN DEFAULT FALSE,
  
  -- KM
  initial_km INTEGER,
  final_km INTEGER,
  km_limit_per_day INTEGER DEFAULT 200,
  extra_km_fee NUMERIC(10,2) DEFAULT 0.50,
  
  -- Status
  status TEXT DEFAULT 'pending' CHECK (status IN (
    'pending', 'confirmed', 'active', 'completed', 'cancelled', 'disputed'
  )),
  
  -- Documentos e Fotos
  contract_url TEXT,
  pickup_photos TEXT[],
  return_photos TEXT[],
  damage_report TEXT,
  
  -- Pagamento
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN (
    'pending', 'paid', 'partial', 'refunded', 'failed'
  )),
  payment_id TEXT,
  
  -- Datas
  confirmed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Comparação de Veículos
CREATE TABLE IF NOT EXISTS vehicle_comparisons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  vehicle_ids UUID[] NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de Ofertas/Propostas
CREATE TABLE IF NOT EXISTS vehicle_offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID REFERENCES profiles(id),
  
  offered_price NUMERIC(10,2) NOT NULL,
  message TEXT,
  
  status TEXT DEFAULT 'pending' CHECK (status IN (
    'pending', 'accepted', 'rejected', 'countered', 'expired'
  )),
  
  counter_price NUMERIC(10,2),
  seller_response TEXT,
  
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '48 hours'),
  responded_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para Performance
CREATE INDEX IF NOT EXISTS idx_test_drives_vehicle ON vehicle_test_drives(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_test_drives_user ON vehicle_test_drives(user_id);
CREATE INDEX IF NOT EXISTS idx_test_drives_status ON vehicle_test_drives(status);
CREATE INDEX IF NOT EXISTS idx_test_drives_date ON vehicle_test_drives(scheduled_datetime);

CREATE INDEX IF NOT EXISTS idx_rentals_vehicle ON vehicle_rentals(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_rentals_renter ON vehicle_rentals(renter_id);
CREATE INDEX IF NOT EXISTS idx_rentals_status ON vehicle_rentals(status);
CREATE INDEX IF NOT EXISTS idx_rentals_dates ON vehicle_rentals(start_date, end_date);

CREATE INDEX IF NOT EXISTS idx_comparisons_user ON vehicle_comparisons(user_id);

CREATE INDEX IF NOT EXISTS idx_offers_vehicle ON vehicle_offers(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_offers_buyer ON vehicle_offers(buyer_id);
CREATE INDEX IF NOT EXISTS idx_offers_status ON vehicle_offers(status);

-- RLS Policies para vehicle_test_drives
ALTER TABLE vehicle_test_drives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view test drives"
  ON vehicle_test_drives FOR SELECT
  USING (true);

CREATE POLICY "Users can schedule test drives"
  ON vehicle_test_drives FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users and sellers can update test drives"
  ON vehicle_test_drives FOR UPDATE
  USING (user_id = auth.uid() OR seller_id = auth.uid());

-- RLS Policies para vehicle_rentals
ALTER TABLE vehicle_rentals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view rentals"
  ON vehicle_rentals FOR SELECT
  USING (true);

CREATE POLICY "Users can create rentals"
  ON vehicle_rentals FOR INSERT
  WITH CHECK (renter_id = auth.uid());

CREATE POLICY "Renters and owners can update rentals"
  ON vehicle_rentals FOR UPDATE
  USING (renter_id = auth.uid() OR owner_id = auth.uid());

-- RLS Policies para vehicle_comparisons
ALTER TABLE vehicle_comparisons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their comparisons"
  ON vehicle_comparisons FOR ALL
  USING (user_id = auth.uid());

-- RLS Policies para vehicle_offers
ALTER TABLE vehicle_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view offers"
  ON vehicle_offers FOR SELECT
  USING (true);

CREATE POLICY "Users can make offers"
  ON vehicle_offers FOR INSERT
  WITH CHECK (buyer_id = auth.uid());

CREATE POLICY "Buyers and sellers can update offers"
  ON vehicle_offers FOR UPDATE
  USING (buyer_id = auth.uid() OR seller_id = auth.uid());