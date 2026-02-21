-- ==========================================
-- MÓDULO DE VEÍCULOS - ESTRUTURAÇÃO COMPLETA
-- ==========================================

-- 1. Tabela de Marcas (Padronização)
CREATE TABLE IF NOT EXISTS vehicle_brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  vehicle_type vehicle_type NOT NULL DEFAULT 'car',
  is_active BOOLEAN DEFAULT TRUE,
  fipe_code TEXT, -- Código para integração Fipe
  country TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabela de Modelos
CREATE TABLE IF NOT EXISTS vehicle_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES vehicle_brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  category TEXT, -- SUV, Sedan, Hatch, etc.
  is_active BOOLEAN DEFAULT TRUE,
  fipe_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(brand_id, slug)
);

-- 3. Tabela de Versões
CREATE TABLE IF NOT EXISTS vehicle_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID REFERENCES vehicle_models(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- Ex: 2.0 Titanium 4x4 16V
  engine TEXT, -- 2.0, 1.6, etc.
  fuel_type TEXT, -- Gasolina, Flex, Diesel, Elétrico
  transmission TEXT, -- Automático, Manual
  year_start INTEGER,
  year_end INTEGER,
  horsepower INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  fipe_code TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabela de Anúncios (Listings) - Expansão da tabela vehicles ou nova tabela
-- Vamos criar uma tabela específica para anúncios detalhados, vinculada à tabela vehicles existente ou substituindo-a no contexto de vendas
CREATE TABLE IF NOT EXISTS vehicle_listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Dados do Veículo (Vinculados às tabelas padronizadas)
  brand_id UUID REFERENCES vehicle_brands(id),
  model_id UUID REFERENCES vehicle_models(id),
  version_id UUID REFERENCES vehicle_versions(id),
  
  -- Detalhes Específicos
  year_manufacture INTEGER NOT NULL, -- Ano Fabricação
  year_model INTEGER NOT NULL, -- Ano Modelo
  mileage INTEGER NOT NULL, -- KM
  color TEXT,
  plate_end INTEGER, -- Final da placa (0-9)
  license_plate TEXT, -- Opcional, oculto no frontend
  vin_code TEXT, -- Chassi (Opcional, privado)
  
  -- Características
  fuel_type TEXT,
  transmission TEXT,
  doors INTEGER,
  features TEXT[], -- Ar condicionado, Vidro elétrico, etc.
  description TEXT,
  
  -- Negócio
  listing_type TEXT NOT NULL CHECK (listing_type IN ('sale', 'rent', 'both')),
  sale_price NUMERIC(12,2),
  monthly_rent_price NUMERIC(10,2),
  daily_rent_price NUMERIC(10,2),
  is_negotiable BOOLEAN DEFAULT TRUE,
  accepts_trade_in BOOLEAN DEFAULT FALSE,
  
  -- Mídia
  images TEXT[],
  video_url TEXT,
  
  -- Localização
  city TEXT,
  state TEXT,
  zip_code TEXT,
  
  -- Status
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'pending', 'sold', 'rented', 'paused', 'expired')),
  views_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabela de Histórico do Veículo
CREATE TABLE IF NOT EXISTS vehicle_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID REFERENCES vehicle_listings(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL, -- maintenance, accident, fine, tax, transfer
  event_date DATE NOT NULL,
  description TEXT NOT NULL,
  cost NUMERIC(10,2),
  mileage_at_event INTEGER,
  documents TEXT[], -- Fotos de notas fiscais, etc.
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabela de Vistorias
CREATE TABLE IF NOT EXISTS vehicle_inspections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID REFERENCES vehicle_listings(id) ON DELETE CASCADE,
  inspector_id UUID REFERENCES profiles(id),
  inspection_date TIMESTAMPTZ DEFAULT NOW(),
  
  -- Pontuações (0-100 ou 1-5)
  overall_rating INTEGER,
  mechanical_rating INTEGER,
  bodywork_rating INTEGER,
  interior_rating INTEGER,
  documentation_rating INTEGER,
  
  inspector_notes TEXT,
  photos TEXT[],
  pdf_url TEXT, -- Laudo em PDF
  
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabela de Favoritos
CREATE TABLE IF NOT EXISTS vehicle_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES vehicle_listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, listing_id)
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_vehicle_listings_brand ON vehicle_listings(brand_id);
CREATE INDEX IF NOT EXISTS idx_vehicle_listings_model ON vehicle_listings(model_id);
CREATE INDEX IF NOT EXISTS idx_vehicle_listings_price ON vehicle_listings(sale_price);
CREATE INDEX IF NOT EXISTS idx_vehicle_listings_status ON vehicle_listings(status);
CREATE INDEX IF NOT EXISTS idx_vehicle_listings_type ON vehicle_listings(listing_type);

-- RLS Policies
ALTER TABLE vehicle_brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read brands" ON vehicle_brands FOR SELECT USING (true);

ALTER TABLE vehicle_models ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read models" ON vehicle_models FOR SELECT USING (true);

ALTER TABLE vehicle_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read versions" ON vehicle_versions FOR SELECT USING (true);

ALTER TABLE vehicle_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read active listings" ON vehicle_listings FOR SELECT USING (status = 'active' OR owner_id = auth.uid());
CREATE POLICY "Owners manage listings" ON vehicle_listings FOR ALL USING (owner_id = auth.uid());

ALTER TABLE vehicle_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read history" ON vehicle_history FOR SELECT USING (true);
CREATE POLICY "Owners manage history" ON vehicle_history FOR ALL USING (
  EXISTS (SELECT 1 FROM vehicle_listings WHERE id = vehicle_history.listing_id AND owner_id = auth.uid())
);

ALTER TABLE vehicle_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage favorites" ON vehicle_favorites FOR ALL USING (user_id = auth.uid());