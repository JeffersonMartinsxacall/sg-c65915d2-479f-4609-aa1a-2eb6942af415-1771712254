-- ==========================================
-- MÓDULO DE IMÓVEIS - EXPANSÃO COMPLETA
-- ==========================================

-- 1. Adicionar novos tipos de imóvel ao ENUM
ALTER TYPE property_type ADD VALUE IF NOT EXISTS 'condominium';
ALTER TYPE property_type ADD VALUE IF NOT EXISTS 'guesthouse';
ALTER TYPE property_type ADD VALUE IF NOT EXISTS 'farm';
ALTER TYPE property_type ADD VALUE IF NOT EXISTS 'warehouse';
ALTER TYPE property_type ADD VALUE IF NOT EXISTS 'office';

-- 2. Criar ENUM para modalidades de aluguel
CREATE TYPE rental_modality AS ENUM (
  'monthly',     -- Aluguel mensal tradicional
  'daily',       -- Diária (Airbnb style)
  'seasonal'     -- Temporada (semanas/meses)
);

-- 3. Criar ENUM para tipos de garantia aceita
CREATE TYPE guarantee_type AS ENUM (
  'guarantor',          -- Fiador
  'insurance',          -- Seguro Fiança
  'deposit',            -- Caução
  'credit_card',        -- Cartão de Crédito
  'capitalization',     -- Título de Capitalização
  'advance_payment'     -- Adiantamento de aluguéis
);

-- 4. Criar tabela de imobiliárias
CREATE TABLE IF NOT EXISTS real_estate_agencies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city_id UUID NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  
  -- Dados da Imobiliária
  name TEXT NOT NULL,
  cnpj VARCHAR(18) UNIQUE,
  creci_company VARCHAR(20), -- CRECI da empresa
  email VARCHAR(255),
  phone VARCHAR(20),
  whatsapp VARCHAR(20),
  website TEXT,
  
  -- Endereço
  address TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  
  -- Visual
  logo_url TEXT,
  banner_url TEXT,
  description TEXT,
  
  -- Status
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  rating DECIMAL(3,2) DEFAULT 5.00,
  total_properties INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE real_estate_agencies IS '🏢 Imobiliárias cadastradas na plataforma';
COMMENT ON COLUMN real_estate_agencies.creci_company IS 'CRECI da empresa (validado)';

-- 5. Criar tabela de corretores
CREATE TABLE IF NOT EXISTS real_estate_brokers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  agency_id UUID REFERENCES real_estate_agencies(id) ON DELETE SET NULL,
  
  -- Dados do Corretor
  creci VARCHAR(20) NOT NULL UNIQUE, -- Ex: "CRECI 12345-F/SP"
  creci_state CHAR(2) NOT NULL, -- UF do CRECI
  full_name TEXT NOT NULL,
  cpf VARCHAR(14) UNIQUE,
  email VARCHAR(255),
  phone VARCHAR(20),
  whatsapp VARCHAR(20),
  
  -- Especialidades
  specialties TEXT[], -- Ex: ["Residencial", "Comercial", "Rural"]
  
  -- Validação e Confiança (similar ao sistema de CRM)
  is_verified BOOLEAN DEFAULT false,
  verification_source TEXT, -- "manual", "creci_api", "documents"
  verified_by UUID REFERENCES profiles(id),
  verified_at TIMESTAMPTZ,
  trust_score INTEGER DEFAULT 0, -- 0-100
  total_sales INTEGER DEFAULT 0,
  total_rentals INTEGER DEFAULT 0,
  
  -- Visual
  photo_url TEXT,
  bio TEXT,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_available BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  CONSTRAINT valid_creci_state CHECK (creci_state ~ '^[A-Z]{2}$')
);

COMMENT ON TABLE real_estate_brokers IS '👤 Corretores de imóveis com CRECI validado';
COMMENT ON COLUMN real_estate_brokers.trust_score IS 'Score de confiança 0-100 (incrementa com vendas/aluguéis)';

-- 6. Expandir tabela properties com TODOS os campos necessários
ALTER TABLE properties
  -- Modalidades
  ADD COLUMN IF NOT EXISTS is_for_daily_rent BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS rent_price_daily DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS min_daily_stay INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS max_daily_stay INTEGER,
  
  -- Relacionamentos
  ADD COLUMN IF NOT EXISTS agency_id UUID REFERENCES real_estate_agencies(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS broker_id UUID REFERENCES real_estate_brokers(id) ON DELETE SET NULL,
  
  -- 🐕 ACEITA PET (OBRIGATÓRIO!)
  ADD COLUMN IF NOT EXISTS accepts_pets BOOLEAN,
  ADD COLUMN IF NOT EXISTS pet_policy TEXT, -- Detalhes: tamanho, quantidade, taxa
  ADD COLUMN IF NOT EXISTS pet_deposit DECIMAL(10,2), -- Caução adicional para pet
  
  -- 💰 Custos Detalhados
  ADD COLUMN IF NOT EXISTS condominium_fee DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS iptu_annual DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS iptu_monthly DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS energy_bill_avg DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS water_bill_avg DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS gas_bill_avg DECIMAL(10,2),
  
  -- 🔑 Garantias Aceitas (array de ENUMs)
  ADD COLUMN IF NOT EXISTS accepted_guarantees guarantee_type[],
  
  -- 📋 Requisitos de Entrada
  ADD COLUMN IF NOT EXISTS minimum_income_multiplier DECIMAL(5,2), -- Ex: 3x o aluguel
  ADD COLUMN IF NOT EXISTS minimum_credit_score INTEGER, -- Ex: 600
  ADD COLUMN IF NOT EXISTS required_documents TEXT[], -- Lista de documentos necessários
  ADD COLUMN IF NOT EXISTS entry_requirements TEXT, -- Texto livre com requisitos
  
  -- 📄 Documentação
  ADD COLUMN IF NOT EXISTS deed_number TEXT, -- Número da escritura
  ADD COLUMN IF NOT EXISTS registration_number TEXT, -- Matrícula do imóvel
  
  -- 🏗️ Características Físicas Detalhadas
  ADD COLUMN IF NOT EXISTS total_area_sqm DECIMAL(10,2), -- Área total do terreno
  ADD COLUMN IF NOT EXISTS built_area_sqm DECIMAL(10,2), -- Área construída
  ADD COLUMN IF NOT EXISTS garage_spaces INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS floor_number INTEGER, -- Andar (apartamentos)
  ADD COLUMN IF NOT EXISTS total_floors INTEGER, -- Total de andares do prédio
  ADD COLUMN IF NOT EXISTS year_built INTEGER,
  ADD COLUMN IF NOT EXISTS is_furnished BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS furniture_description TEXT,
  
  -- 🏢 Condomínio
  ADD COLUMN IF NOT EXISTS is_in_condominium BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS condominium_name TEXT,
  ADD COLUMN IF NOT EXISTS condominium_amenities TEXT[], -- Piscina, academia, etc.
  
  -- 🌆 Vizinhança e Localização
  ADD COLUMN IF NOT EXISTS neighborhood TEXT,
  ADD COLUMN IF NOT EXISTS zip_code VARCHAR(10),
  ADD COLUMN IF NOT EXISTS nearby_points_of_interest TEXT[], -- Escolas, mercados, etc.
  
  -- 📸 Mídia
  ADD COLUMN IF NOT EXISTS video_url TEXT, -- Tour virtual ou vídeo
  ADD COLUMN IF NOT EXISTS virtual_tour_url TEXT, -- Link para tour 360°
  ADD COLUMN IF NOT EXISTS floor_plan_url TEXT, -- Planta baixa
  
  -- 📅 Disponibilidade
  ADD COLUMN IF NOT EXISTS available_from DATE,
  ADD COLUMN IF NOT EXISTS is_immediately_available BOOLEAN DEFAULT true,
  
  -- 🎯 Diferenciais
  ADD COLUMN IF NOT EXISTS highlights TEXT[], -- Destaques do imóvel
  ADD COLUMN IF NOT EXISTS restrictions TEXT[], -- Restrições (ex: sem pet, sem fumantes)
  
  -- 📊 Status e Visibilidade
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS favorites_count INTEGER DEFAULT 0,
  
  -- Timestamps
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 7. Criar tabela de visitas agendadas
CREATE TABLE IF NOT EXISTS property_visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  visitor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  broker_id UUID REFERENCES real_estate_brokers(id) ON DELETE SET NULL,
  
  -- Agendamento
  scheduled_date DATE NOT NULL,
  scheduled_time TIME NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  
  -- Dados do Visitante
  visitor_name TEXT NOT NULL,
  visitor_phone VARCHAR(20) NOT NULL,
  visitor_email VARCHAR(255),
  visitor_notes TEXT,
  
  -- Status
  status TEXT DEFAULT 'scheduled', -- scheduled, confirmed, completed, cancelled, no_show
  confirmation_sent_at TIMESTAMPTZ,
  reminder_sent_at TIMESTAMPTZ,
  
  -- Avaliação Pós-Visita
  visited_at TIMESTAMPTZ,
  visitor_rating INTEGER, -- 1-5
  visitor_feedback TEXT,
  is_interested BOOLEAN,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE property_visits IS '📅 Agendamento de visitas aos imóveis';

-- 8. Criar tabela de propostas
CREATE TABLE IF NOT EXISTS property_proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  proposer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  broker_id UUID REFERENCES real_estate_brokers(id) ON DELETE SET NULL,
  
  -- Tipo de Proposta
  proposal_type TEXT NOT NULL, -- 'purchase', 'rent'
  
  -- Valores
  offered_amount DECIMAL(12,2) NOT NULL,
  original_amount DECIMAL(12,2) NOT NULL, -- Preço pedido original
  
  -- Condições
  payment_method TEXT, -- 'cash', 'financing', 'mixed'
  down_payment DECIMAL(12,2), -- Entrada
  financing_percentage DECIMAL(5,2), -- % financiado
  
  -- Garantias (para aluguel)
  guarantee_type guarantee_type,
  guarantor_name TEXT,
  guarantor_cpf VARCHAR(14),
  guarantor_income DECIMAL(10,2),
  
  -- Documentação
  proof_of_income_url TEXT,
  credit_report_url TEXT,
  identity_document_url TEXT,
  additional_documents TEXT[],
  
  -- Mensagem
  message TEXT,
  
  -- Status
  status TEXT DEFAULT 'pending', -- pending, accepted, rejected, counter_offer, expired
  owner_response TEXT,
  counter_offer_amount DECIMAL(12,2),
  
  -- Timestamps
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  accepted_at TIMESTAMPTZ,
  rejected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE property_proposals IS '💰 Propostas de compra/aluguel de imóveis';

-- 9. Criar tabela de favoritos
CREATE TABLE IF NOT EXISTS property_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(property_id, user_id)
);

COMMENT ON TABLE property_favorites IS '⭐ Imóveis favoritados pelos usuários';

-- 10. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_properties_accepts_pets ON properties(accepts_pets) WHERE accepts_pets = true;
CREATE INDEX IF NOT EXISTS idx_properties_agency ON properties(agency_id);
CREATE INDEX IF NOT EXISTS idx_properties_broker ON properties(broker_id);
CREATE INDEX IF NOT EXISTS idx_properties_price_range ON properties(rent_price_monthly, sale_price);
CREATE INDEX IF NOT EXISTS idx_properties_daily_rent ON properties(is_for_daily_rent) WHERE is_for_daily_rent = true;
CREATE INDEX IF NOT EXISTS idx_properties_featured ON properties(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_properties_neighborhood ON properties(neighborhood);

CREATE INDEX IF NOT EXISTS idx_real_estate_agencies_city ON real_estate_agencies(city_id);
CREATE INDEX IF NOT EXISTS idx_real_estate_agencies_creci ON real_estate_agencies(creci_company);

CREATE INDEX IF NOT EXISTS idx_real_estate_brokers_creci ON real_estate_brokers(creci, creci_state);
CREATE INDEX IF NOT EXISTS idx_real_estate_brokers_agency ON real_estate_brokers(agency_id);
CREATE INDEX IF NOT EXISTS idx_real_estate_brokers_trust_score ON real_estate_brokers(trust_score DESC);

CREATE INDEX IF NOT EXISTS idx_property_visits_property ON property_visits(property_id);
CREATE INDEX IF NOT EXISTS idx_property_visits_date ON property_visits(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_property_visits_status ON property_visits(status);

CREATE INDEX IF NOT EXISTS idx_property_proposals_property ON property_proposals(property_id);
CREATE INDEX IF NOT EXISTS idx_property_proposals_status ON property_proposals(status);

-- 11. Criar triggers de atualização automática
CREATE OR REPLACE FUNCTION update_property_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_properties_updated_at
  BEFORE UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION update_property_updated_at();

CREATE TRIGGER trigger_update_agencies_updated_at
  BEFORE UPDATE ON real_estate_agencies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trigger_update_brokers_updated_at
  BEFORE UPDATE ON real_estate_brokers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 12. Criar função para incrementar confiança do corretor (similar ao CRM)
CREATE OR REPLACE FUNCTION increment_broker_trust(
  p_creci TEXT,
  p_uf CHAR(2)
)
RETURNS void AS $$
BEGIN
  UPDATE real_estate_brokers
  SET 
    trust_score = LEAST(trust_score + 5, 100),
    updated_at = NOW()
  WHERE creci = p_creci AND creci_state = p_uf;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION increment_broker_trust IS 'Incrementa score de confiança do corretor após venda/aluguel bem-sucedido';

-- 13. Criar função para validar formato de CRECI
CREATE OR REPLACE FUNCTION validate_creci_format(
  p_creci TEXT,
  p_uf CHAR(2)
)
RETURNS BOOLEAN AS $$
DECLARE
  valid_states TEXT[] := ARRAY['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
BEGIN
  -- Verificar se UF é válida
  IF NOT (p_uf = ANY(valid_states)) THEN
    RETURN false;
  END IF;
  
  -- Verificar se CRECI tem formato válido (ex: "CRECI 12345-F/SP" ou "12345")
  IF p_creci ~ '^\d{4,7}(-[FJ])?$' THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION validate_creci_format IS 'Valida formato do CRECI (4-7 dígitos + opcional -F ou -J)';