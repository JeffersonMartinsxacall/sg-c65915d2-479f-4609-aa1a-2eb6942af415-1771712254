-- ==========================================
-- MÓDULO DE SERVIÇOS ON-DEMAND - EXPANSÃO COMPLETA
-- Sistema revolucionário com badges, validação e reputação
-- ==========================================

-- ==========================================
-- 1. TABELA DE CATEGORIAS (HIERÁRQUICA)
-- ==========================================

CREATE TABLE IF NOT EXISTS service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID REFERENCES service_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon_emoji TEXT DEFAULT '🔧',
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  requires_certification BOOLEAN DEFAULT false,
  average_price_range TEXT, -- Ex: "R$ 50-150/hora"
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE service_categories IS '📂 Categorias e subcategorias de serviços (estrutura hierárquica)';
COMMENT ON COLUMN service_categories.parent_id IS 'NULL = categoria principal, UUID = subcategoria';
COMMENT ON COLUMN service_categories.requires_certification IS 'Se true, requer certificado para oferecer';

CREATE INDEX idx_service_categories_parent ON service_categories(parent_id);
CREATE INDEX idx_service_categories_slug ON service_categories(slug);
CREATE INDEX idx_service_categories_active ON service_categories(is_active);

-- ==========================================
-- 2. EXPANDIR TABELA SERVICE_PROVIDERS
-- ==========================================

-- Adicionar novas colunas à tabela existente
ALTER TABLE service_providers 
ADD COLUMN IF NOT EXISTS subcategory_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS business_name TEXT,
ADD COLUMN IF NOT EXISTS cpf_cnpj TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS whatsapp TEXT,
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS experience_years INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS specialties TEXT[],
ADD COLUMN IF NOT EXISTS service_area_radius NUMERIC(10,2) DEFAULT 10.0, -- km
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS banner_url TEXT,

-- 🎯 SISTEMA DE BADGES
ADD COLUMN IF NOT EXISTS badges TEXT[] DEFAULT '{}', -- ['verified', 'top_rated', 'pro', 'fast_response', 'eco_friendly']
ADD COLUMN IF NOT EXISTS badge_count INTEGER DEFAULT 0,

-- 🔒 SISTEMA DE VALIDAÇÃO
ADD COLUMN IF NOT EXISTS identity_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS identity_document_url TEXT,
ADD COLUMN IF NOT EXISTS address_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS background_check_passed BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS background_check_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS certifications JSONB DEFAULT '[]', -- [{name, url, issuer, date, expires}]

-- ⭐ SISTEMA DE REPUTAÇÃO
ADD COLUMN IF NOT EXISTS rating NUMERIC(3,2) DEFAULT 5.00 CHECK (rating >= 0 AND rating <= 5),
ADD COLUMN IF NOT EXISTS total_reviews INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_bookings INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS completed_bookings INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS cancelled_bookings INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS response_time_minutes INTEGER DEFAULT 60,
ADD COLUMN IF NOT EXISTS acceptance_rate NUMERIC(5,2) DEFAULT 100.00,
ADD COLUMN IF NOT EXISTS completion_rate NUMERIC(5,2) DEFAULT 100.00,
ADD COLUMN IF NOT EXISTS on_time_rate NUMERIC(5,2) DEFAULT 100.00,

-- 💰 PRICING
ADD COLUMN IF NOT EXISTS base_price NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS price_per_hour NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS minimum_service_fee NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS emergency_surcharge NUMERIC(5,2) DEFAULT 0, -- %
ADD COLUMN IF NOT EXISTS weekend_surcharge NUMERIC(5,2) DEFAULT 0, -- %
ADD COLUMN IF NOT EXISTS pricing_table JSONB DEFAULT '[]', -- [{service, price, unit}]

-- 📅 DISPONIBILIDADE
ADD COLUMN IF NOT EXISTS working_hours JSONB DEFAULT '{}', -- {monday: {start: '08:00', end: '18:00'}}
ADD COLUMN IF NOT EXISTS accepts_emergency_calls BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS accepts_weekend_bookings BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS min_advance_booking_hours INTEGER DEFAULT 24,

-- 🛡️ GARANTIAS E SEGUROS
ADD COLUMN IF NOT EXISTS offers_guarantee BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS guarantee_days INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS has_insurance BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS insurance_policy_number TEXT,
ADD COLUMN IF NOT EXISTS insurance_coverage_amount NUMERIC(12,2),

-- 📊 ESTATÍSTICAS
ADD COLUMN IF NOT EXISTS profile_views INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS profile_clicks INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS joined_at TIMESTAMPTZ DEFAULT NOW(),

ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Índices para a tabela expandida
CREATE INDEX IF NOT EXISTS idx_service_providers_subcategory ON service_providers(subcategory_id);
CREATE INDEX IF NOT EXISTS idx_service_providers_badges ON service_providers USING GIN(badges);
CREATE INDEX IF NOT EXISTS idx_service_providers_rating ON service_providers(rating DESC);
CREATE INDEX IF NOT EXISTS idx_service_providers_verified ON service_providers(is_verified);
CREATE INDEX IF NOT EXISTS idx_service_providers_available ON service_providers(is_available);
CREATE INDEX IF NOT EXISTS idx_service_providers_city_category ON service_providers(city_id, service_category);

COMMENT ON COLUMN service_providers.badges IS '🎖️ Badges conquistados: verified, top_rated, pro, fast_response, eco_friendly, etc.';
COMMENT ON COLUMN service_providers.response_time_minutes IS '⏱️ Tempo médio de resposta (calculado automaticamente)';
COMMENT ON COLUMN service_providers.acceptance_rate IS '✅ Taxa de aceitação de solicitações (0-100%)';
COMMENT ON COLUMN service_providers.completion_rate IS '✔️ Taxa de conclusão de serviços (0-100%)';
COMMENT ON COLUMN service_providers.on_time_rate IS '⏰ Taxa de pontualidade (0-100%)';

-- ==========================================
-- 3. PORTFOLIO DE TRABALHOS
-- ==========================================

CREATE TABLE IF NOT EXISTS service_portfolio (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider_id UUID NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
  images TEXT[] DEFAULT '{}',
  before_image TEXT,
  after_image TEXT,
  project_date DATE,
  project_duration TEXT, -- Ex: "2 dias"
  project_cost NUMERIC(10,2),
  client_name TEXT, -- Opcional, com permissão
  client_testimonial TEXT,
  is_featured BOOLEAN DEFAULT false,
  likes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE service_portfolio IS '📸 Portfolio de trabalhos realizados pelos prestadores';

CREATE INDEX idx_service_portfolio_provider ON service_portfolio(provider_id);
CREATE INDEX idx_service_portfolio_category ON service_portfolio(category_id);
CREATE INDEX idx_service_portfolio_featured ON service_portfolio(is_featured);

-- ==========================================
-- 4. REVIEWS DETALHADOS
-- ==========================================

CREATE TABLE IF NOT EXISTS service_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES service_bookings(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Avaliações Detalhadas (1-5 estrelas cada)
  overall_rating INTEGER NOT NULL CHECK (overall_rating >= 1 AND overall_rating <= 5),
  quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
  professionalism_rating INTEGER CHECK (professionalism_rating >= 1 AND professionalism_rating <= 5),
  punctuality_rating INTEGER CHECK (punctuality_rating >= 1 AND punctuality_rating <= 5),
  value_rating INTEGER CHECK (value_rating >= 1 AND value_rating <= 5),
  communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
  
  comment TEXT,
  pros TEXT[], -- Pontos positivos
  cons TEXT[], -- Pontos negativos
  images TEXT[] DEFAULT '{}', -- Fotos do resultado
  
  -- Flags
  would_hire_again BOOLEAN DEFAULT true,
  is_verified_booking BOOLEAN DEFAULT true, -- Só pode avaliar quem contratou
  is_featured BOOLEAN DEFAULT false,
  
  -- Resposta do Prestador
  provider_response TEXT,
  provider_responded_at TIMESTAMPTZ,
  
  -- Utilidade da Review
  helpful_count INTEGER DEFAULT 0,
  not_helpful_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE service_reviews IS '⭐ Reviews detalhados dos serviços prestados';

CREATE INDEX idx_service_reviews_provider ON service_reviews(provider_id);
CREATE INDEX idx_service_reviews_customer ON service_reviews(customer_id);
CREATE INDEX idx_service_reviews_booking ON service_reviews(booking_id);
CREATE INDEX idx_service_reviews_rating ON service_reviews(overall_rating DESC);
CREATE INDEX idx_service_reviews_verified ON service_reviews(is_verified_booking);

-- ==========================================
-- 5. TABELA DE PREÇOS (TRANSPARÊNCIA)
-- ==========================================

CREATE TABLE IF NOT EXISTS service_pricing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider_id UUID NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  category_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  description TEXT,
  unit TEXT NOT NULL, -- 'hora', 'dia', 'serviço', 'm²', 'unidade'
  base_price NUMERIC(10,2) NOT NULL,
  min_price NUMERIC(10,2),
  max_price NUMERIC(10,2),
  estimated_duration TEXT, -- Ex: "2-3 horas"
  includes TEXT[], -- O que está incluído no preço
  excludes TEXT[], -- O que NÃO está incluído
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE service_pricing IS '💰 Tabela de preços transparente dos prestadores';

CREATE INDEX idx_service_pricing_provider ON service_pricing(provider_id);
CREATE INDEX idx_service_pricing_category ON service_pricing(category_id);

-- ==========================================
-- 6. CERTIFICAÇÕES E DOCUMENTOS
-- ==========================================

CREATE TABLE IF NOT EXISTS provider_certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider_id UUID NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  certification_type TEXT NOT NULL, -- 'CPF', 'CNPJ', 'RG', 'CNH', 'Certificado Profissional', etc.
  certification_name TEXT NOT NULL,
  issuing_authority TEXT, -- Quem emitiu
  document_number TEXT,
  document_url TEXT, -- URL do documento (privado)
  issue_date DATE,
  expiry_date DATE,
  is_verified BOOLEAN DEFAULT false,
  verified_by UUID REFERENCES profiles(id),
  verified_at TIMESTAMPTZ,
  verification_notes TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE provider_certifications IS '📜 Certificações e documentos dos prestadores';

CREATE INDEX idx_provider_certifications_provider ON provider_certifications(provider_id);
CREATE INDEX idx_provider_certifications_type ON provider_certifications(certification_type);
CREATE INDEX idx_provider_certifications_verified ON provider_certifications(is_verified);

-- ==========================================
-- 7. CHAT/MENSAGENS
-- ==========================================

CREATE TABLE IF NOT EXISTS service_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES service_bookings(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  is_system_message BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE service_messages IS '💬 Chat entre cliente e prestador';

CREATE INDEX idx_service_messages_booking ON service_messages(booking_id);
CREATE INDEX idx_service_messages_sender ON service_messages(sender_id);
CREATE INDEX idx_service_messages_receiver ON service_messages(receiver_id);
CREATE INDEX idx_service_messages_unread ON service_messages(receiver_id, is_read) WHERE is_read = false;

-- ==========================================
-- 8. EXPANDIR SERVICE_BOOKINGS
-- ==========================================

ALTER TABLE service_bookings
ADD COLUMN IF NOT EXISTS service_pricing_id UUID REFERENCES service_pricing(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS subcategory_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}', -- Fotos do problema
ADD COLUMN IF NOT EXISTS urgency_level TEXT DEFAULT 'normal' CHECK (urgency_level IN ('low', 'normal', 'high', 'emergency')),
ADD COLUMN IF NOT EXISTS preferred_date DATE,
ADD COLUMN IF NOT EXISTS preferred_time_start TIME,
ADD COLUMN IF NOT EXISTS preferred_time_end TIME,
ADD COLUMN IF NOT EXISTS flexible_schedule BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS contact_phone TEXT,
ADD COLUMN IF NOT EXISTS contact_name TEXT,
ADD COLUMN IF NOT EXISTS additional_info JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS quote_requested BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS quote_amount NUMERIC(10,2),
ADD COLUMN IF NOT EXISTS quote_details TEXT,
ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES profiles(id),
ADD COLUMN IF NOT EXISTS cancellation_reason TEXT,
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS completion_photos TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS completion_notes TEXT,
ADD COLUMN IF NOT EXISTS warranty_until DATE,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_service_bookings_provider ON service_bookings(provider_id);
CREATE INDEX IF NOT EXISTS idx_service_bookings_customer ON service_bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_service_bookings_status ON service_bookings(status);
CREATE INDEX IF NOT EXISTS idx_service_bookings_date ON service_bookings(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_service_bookings_urgency ON service_bookings(urgency_level);

-- ==========================================
-- 9. FAVORITOS
-- ==========================================

CREATE TABLE IF NOT EXISTS service_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, provider_id)
);

COMMENT ON TABLE service_favorites IS '💛 Prestadores favoritados pelos usuários';

CREATE INDEX idx_service_favorites_user ON service_favorites(user_id);
CREATE INDEX idx_service_favorites_provider ON service_favorites(provider_id);

-- ==========================================
-- 10. FUNÇÕES SQL ÚTEIS
-- ==========================================

-- Função para calcular rating médio
CREATE OR REPLACE FUNCTION calculate_provider_rating(provider_uuid UUID)
RETURNS NUMERIC AS $$
BEGIN
  RETURN (
    SELECT COALESCE(AVG(overall_rating), 5.0)
    FROM service_reviews
    WHERE provider_id = provider_uuid
  );
END;
$$ LANGUAGE plpgsql;

-- Função para atualizar badges automaticamente
CREATE OR REPLACE FUNCTION update_provider_badges()
RETURNS TRIGGER AS $$
DECLARE
  new_badges TEXT[] := '{}';
BEGIN
  -- Verified Badge
  IF NEW.is_verified AND NEW.identity_verified AND NEW.background_check_passed THEN
    new_badges := array_append(new_badges, 'verified');
  END IF;
  
  -- Top Rated Badge (rating >= 4.8 e 20+ reviews)
  IF NEW.rating >= 4.8 AND NEW.total_reviews >= 20 THEN
    new_badges := array_append(new_badges, 'top_rated');
  END IF;
  
  -- Pro Badge (100+ bookings completos)
  IF NEW.completed_bookings >= 100 THEN
    new_badges := array_append(new_badges, 'pro');
  END IF;
  
  -- Fast Response Badge (responde em < 30 min)
  IF NEW.response_time_minutes <= 30 THEN
    new_badges := array_append(new_badges, 'fast_response');
  END IF;
  
  -- Reliable Badge (completion rate >= 95%)
  IF NEW.completion_rate >= 95.0 THEN
    new_badges := array_append(new_badges, 'reliable');
  END IF;
  
  -- Punctual Badge (on_time_rate >= 95%)
  IF NEW.on_time_rate >= 95.0 THEN
    new_badges := array_append(new_badges, 'punctual');
  END IF;
  
  NEW.badges := new_badges;
  NEW.badge_count := array_length(new_badges, 1);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar badges
DROP TRIGGER IF EXISTS trigger_update_provider_badges ON service_providers;
CREATE TRIGGER trigger_update_provider_badges
  BEFORE UPDATE ON service_providers
  FOR EACH ROW
  EXECUTE FUNCTION update_provider_badges();

-- ==========================================
-- 11. RLS POLICIES
-- ==========================================

-- service_categories
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active categories" ON service_categories FOR SELECT USING (is_active = true);

-- service_portfolio
ALTER TABLE service_portfolio ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view portfolio" ON service_portfolio FOR SELECT USING (true);
CREATE POLICY "Providers can manage their portfolio" ON service_portfolio FOR ALL USING (provider_id IN (SELECT id FROM service_providers WHERE profile_id = auth.uid()));

-- service_reviews
ALTER TABLE service_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view reviews" ON service_reviews FOR SELECT USING (true);
CREATE POLICY "Customers can create reviews" ON service_reviews FOR INSERT WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Providers can respond to reviews" ON service_reviews FOR UPDATE USING (provider_id IN (SELECT id FROM service_providers WHERE profile_id = auth.uid()));

-- service_pricing
ALTER TABLE service_pricing ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view pricing" ON service_pricing FOR SELECT USING (is_active = true);
CREATE POLICY "Providers can manage their pricing" ON service_pricing FOR ALL USING (provider_id IN (SELECT id FROM service_providers WHERE profile_id = auth.uid()));

-- provider_certifications
ALTER TABLE provider_certifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Providers can view their certifications" ON provider_certifications FOR SELECT USING (provider_id IN (SELECT id FROM service_providers WHERE profile_id = auth.uid()));
CREATE POLICY "Providers can insert their certifications" ON provider_certifications FOR INSERT WITH CHECK (provider_id IN (SELECT id FROM service_providers WHERE profile_id = auth.uid()));

-- service_messages
ALTER TABLE service_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their messages" ON service_messages FOR SELECT USING (sender_id = auth.uid() OR receiver_id = auth.uid());
CREATE POLICY "Users can send messages" ON service_messages FOR INSERT WITH CHECK (sender_id = auth.uid());

-- service_favorites
ALTER TABLE service_favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their favorites" ON service_favorites FOR ALL USING (user_id = auth.uid());

-- ==========================================
-- 12. INSERIR CATEGORIAS INICIAIS
-- ==========================================

-- Limpar categorias existentes
DELETE FROM service_categories;

-- 1. Casa e Construção
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Casa e Construção', 'casa-construcao', '🏠', 'Serviços de construção, reforma e manutenção residencial', 1);

-- Subcategorias de Casa e Construção
INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range, requires_certification) VALUES
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Pedreiro', 'pedreiro', '🧱', 1, 'R$ 80-150/hora', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Pintor', 'pintor', '🎨', 2, 'R$ 60-120/hora', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Eletricista', 'eletricista', '⚡', 3, 'R$ 100-200/hora', true),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Encanador', 'encanador', '🔧', 4, 'R$ 90-180/hora', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Marceneiro', 'marceneiro', '🪚', 5, 'R$ 80-150/hora', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Serralheiro', 'serralheiro', '🔩', 6, 'R$ 90-180/hora', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Vidraceiro', 'vidraceiro', '🪟', 7, 'R$ 100-200/serviço', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Gesso e Drywall', 'gesso-drywall', '🧰', 8, 'R$ 70-140/m²', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Reformas Gerais', 'reformas-gerais', '🏗️', 9, 'Orçamento personalizado', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Jardinagem', 'jardinagem', '🌱', 10, 'R$ 60-120/hora', false),
((SELECT id FROM service_categories WHERE slug = 'casa-construcao'), 'Paisagismo', 'paisagismo', '🌳', 11, 'Orçamento personalizado', false);

-- 2. Manutenção e Reparos
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Manutenção e Reparos', 'manutencao-reparos', '🔧', 'Conserto e manutenção de equipamentos', 2);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'Ar Condicionado', 'ar-condicionado', '❄️', 1, 'R$ 80-200/serviço'),
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'Geladeira', 'geladeira', '🧊', 2, 'R$ 100-300/serviço'),
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'Máquina de Lavar', 'maquina-lavar', '🌀', 3, 'R$ 80-250/serviço'),
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'TV e Eletrônicos', 'tv-eletronicos', '📺', 4, 'R$ 60-200/serviço'),
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'Computador', 'computador', '💻', 5, 'R$ 80-180/hora'),
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'Celular', 'celular', '📱', 6, 'R$ 50-300/serviço'),
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'Fechaduras', 'fechaduras', '🔐', 7, 'R$ 80-200/serviço'),
((SELECT id FROM service_categories WHERE slug = 'manutencao-reparos'), 'Portões e Alarmes', 'portoes-alarmes', '🚪', 8, 'R$ 100-300/serviço');

-- 3. Limpeza e Organização
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Limpeza e Organização', 'limpeza-organizacao', '🧹', 'Serviços de limpeza e organização profissional', 3);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'limpeza-organizacao'), 'Diarista', 'diarista', '🧹', 1, 'R$ 100-200/dia'),
((SELECT id FROM service_categories WHERE slug = 'limpeza-organizacao'), 'Faxineira', 'faxineira', '🧽', 2, 'R$ 150-300/faxina'),
((SELECT id FROM service_categories WHERE slug = 'limpeza-organizacao'), 'Passadeira', 'passadeira', '👔', 3, 'R$ 50-100/dia'),
((SELECT id FROM service_categories WHERE slug = 'limpeza-organizacao'), 'Limpeza Pós-Obra', 'limpeza-pos-obra', '🏗️', 4, 'R$ 300-800/serviço'),
((SELECT id FROM service_categories WHERE slug = 'limpeza-organizacao'), 'Limpeza Profunda', 'limpeza-profunda', '✨', 5, 'R$ 200-500/serviço'),
((SELECT id FROM service_categories WHERE slug = 'limpeza-organizacao'), 'Organização Profissional', 'organizacao-profissional', '📦', 6, 'R$ 100-250/hora');

-- 4. Beleza e Bem-Estar
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Beleza e Bem-Estar', 'beleza-bem-estar', '💇', 'Serviços de beleza e cuidados pessoais', 4);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'beleza-bem-estar'), 'Cabeleireiro', 'cabeleireiro', '💇', 1, 'R$ 50-200/serviço'),
((SELECT id FROM service_categories WHERE slug = 'beleza-bem-estar'), 'Manicure e Pedicure', 'manicure-pedicure', '💅', 2, 'R$ 30-80/serviço'),
((SELECT id FROM service_categories WHERE slug = 'beleza-bem-estar'), 'Maquiador', 'maquiador', '💄', 3, 'R$ 80-300/serviço'),
((SELECT id FROM service_categories WHERE slug = 'beleza-bem-estar'), 'Massagista', 'massagista', '💆', 4, 'R$ 80-200/hora'),
((SELECT id FROM service_categories WHERE slug = 'beleza-bem-estar'), 'Personal Trainer', 'personal-trainer', '💪', 5, 'R$ 60-150/hora'),
((SELECT id FROM service_categories WHERE slug = 'beleza-bem-estar'), 'Nutricionista', 'nutricionista', '🥗', 6, 'R$ 100-300/consulta'),
((SELECT id FROM service_categories WHERE slug = 'beleza-bem-estar'), 'Psicólogo', 'psicologo', '🧠', 7, 'R$ 100-400/sessão');

-- 5. Educação e Aulas
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Educação e Aulas', 'educacao-aulas', '🎓', 'Professores particulares e aulas diversas', 5);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'educacao-aulas'), 'Matemática', 'matematica', '🔢', 1, 'R$ 40-120/hora'),
((SELECT id FROM service_categories WHERE slug = 'educacao-aulas'), 'Português', 'portugues', '📖', 2, 'R$ 40-120/hora'),
((SELECT id FROM service_categories WHERE slug = 'educacao-aulas'), 'Inglês', 'ingles', '🇬🇧', 3, 'R$ 50-150/hora'),
((SELECT id FROM service_categories WHERE slug = 'educacao-aulas'), 'Espanhol', 'espanhol', '🇪🇸', 4, 'R$ 50-150/hora'),
((SELECT id FROM service_categories WHERE slug = 'educacao-aulas'), 'Música', 'musica', '🎵', 5, 'R$ 60-180/hora'),
((SELECT id FROM service_categories WHERE slug = 'educacao-aulas'), 'Dança', 'danca', '💃', 6, 'R$ 50-120/hora'),
((SELECT id FROM service_categories WHERE slug = 'educacao-aulas'), 'Reforço Escolar', 'reforco-escolar', '📚', 7, 'R$ 40-100/hora');

-- 6. Automotivo
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Automotivo', 'automotivo', '🚗', 'Serviços automotivos e manutenção de veículos', 6);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'automotivo'), 'Mecânico', 'mecanico', '🔧', 1, 'R$ 80-200/hora'),
((SELECT id FROM service_categories WHERE slug = 'automotivo'), 'Lavagem Automotiva', 'lavagem-automotiva', '💦', 2, 'R$ 30-100/serviço'),
((SELECT id FROM service_categories WHERE slug = 'automotivo'), 'Polimento', 'polimento', '✨', 3, 'R$ 150-500/serviço'),
((SELECT id FROM service_categories WHERE slug = 'automotivo'), 'Instalação de Som', 'instalacao-som', '🔊', 4, 'R$ 100-400/serviço'),
((SELECT id FROM service_categories WHERE slug = 'automotivo'), 'Alarme Automotivo', 'alarme-automotivo', '🚨', 5, 'R$ 150-600/instalação'),
((SELECT id FROM service_categories WHERE slug = 'automotivo'), 'Guincho', 'guincho', '🚛', 6, 'R$ 100-400/reboque'),
((SELECT id FROM service_categories WHERE slug = 'automotivo'), 'Chaveiro Automotivo', 'chaveiro-automotivo', '🔑', 7, 'R$ 80-300/serviço');

-- 7. Eventos
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Eventos', 'eventos', '🎉', 'Serviços para festas e eventos', 7);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'eventos'), 'Fotógrafo', 'fotografo', '📸', 1, 'R$ 300-2000/evento'),
((SELECT id FROM service_categories WHERE slug = 'eventos'), 'Cinegrafista', 'cinegrafista', '🎥', 2, 'R$ 400-3000/evento'),
((SELECT id FROM service_categories WHERE slug = 'eventos'), 'DJ', 'dj', '🎧', 3, 'R$ 500-3000/evento'),
((SELECT id FROM service_categories WHERE slug = 'eventos'), 'Banda ao Vivo', 'banda-vivo', '🎸', 4, 'R$ 1000-8000/evento'),
((SELECT id FROM service_categories WHERE slug = 'eventos'), 'Buffet', 'buffet', '🍽️', 5, 'R$ 50-200/pessoa'),
((SELECT id FROM service_categories WHERE slug = 'eventos'), 'Decoração', 'decoracao', '🎈', 6, 'Orçamento personalizado');

-- 8. Tecnologia
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Tecnologia', 'tecnologia', '💻', 'Serviços de TI e tecnologia', 8);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'tecnologia'), 'Desenvolvedor Web', 'desenvolvedor-web', '🌐', 1, 'R$ 80-250/hora'),
((SELECT id FROM service_categories WHERE slug = 'tecnologia'), 'Designer Gráfico', 'designer-grafico', '🎨', 2, 'R$ 60-200/hora'),
((SELECT id FROM service_categories WHERE slug = 'tecnologia'), 'Suporte TI', 'suporte-ti', '🖥️', 3, 'R$ 60-150/hora'),
((SELECT id FROM service_categories WHERE slug = 'tecnologia'), 'Redes e Infraestrutura', 'redes-infraestrutura', '🌐', 4, 'R$ 80-200/hora'),
((SELECT id FROM service_categories WHERE slug = 'tecnologia'), 'Marketing Digital', 'marketing-digital', '📱', 5, 'R$ 100-300/hora'),
((SELECT id FROM service_categories WHERE slug = 'tecnologia'), 'SEO', 'seo', '🔍', 6, 'R$ 1000-5000/mês');

-- 9. Administrativo
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Administrativo', 'administrativo', '📝', 'Serviços administrativos e profissionais', 9);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range, requires_certification) VALUES
((SELECT id FROM service_categories WHERE slug = 'administrativo'), 'Contador', 'contador', '💼', 1, 'R$ 200-800/mês', true),
((SELECT id FROM service_categories WHERE slug = 'administrativo'), 'Advogado', 'advogado', '⚖️', 2, 'R$ 200-1000/consulta', true),
((SELECT id FROM service_categories WHERE slug = 'administrativo'), 'Despachante', 'despachante', '📋', 3, 'Orçamento personalizado', false),
((SELECT id FROM service_categories WHERE slug = 'administrativo'), 'Tradutor', 'tradutor', '🌍', 4, 'R$ 0.10-0.50/palavra', false),
((SELECT id FROM service_categories WHERE slug = 'administrativo'), 'Consultoria Empresarial', 'consultoria-empresarial', '📊', 5, 'R$ 150-500/hora', false);

-- 10. Pet
INSERT INTO service_categories (name, slug, icon_emoji, description, display_order) VALUES
('Pet', 'pet', '🐾', 'Serviços para animais de estimação', 10);

INSERT INTO service_categories (parent_id, name, slug, icon_emoji, display_order, average_price_range) VALUES
((SELECT id FROM service_categories WHERE slug = 'pet'), 'Veterinário', 'veterinario', '🩺', 1, 'R$ 100-400/consulta'),
((SELECT id FROM service_categories WHERE slug = 'pet'), 'Banho e Tosa', 'banho-tosa', '🛁', 2, 'R$ 40-150/serviço'),
((SELECT id FROM service_categories WHERE slug = 'pet'), 'Adestrador', 'adestrador', '🎾', 3, 'R$ 80-200/hora'),
((SELECT id FROM service_categories WHERE slug = 'pet'), 'Pet Sitter', 'pet-sitter', '🏠', 4, 'R$ 30-100/dia'),
((SELECT id FROM service_categories WHERE slug = 'pet'), 'Passeador de Cães', 'passeador-caes', '🐕', 5, 'R$ 20-60/passeio');