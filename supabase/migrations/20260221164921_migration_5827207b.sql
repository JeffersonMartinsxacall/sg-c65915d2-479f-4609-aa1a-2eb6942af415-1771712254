-- ==========================================
-- MÓDULO DE E-COMMERCE & MERCADO
-- Sistema completo de marketplace
-- ==========================================

-- ==========================================
-- 1. CATEGORIAS DE LOJAS
-- ==========================================

CREATE TABLE IF NOT EXISTS store_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID REFERENCES store_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_emoji TEXT DEFAULT '🛍️',
  type TEXT NOT NULL CHECK (type IN ('ecommerce', 'grocery')), -- ecommerce ou supermercado
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_store_categories_parent ON store_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_store_categories_type ON store_categories(type);
CREATE INDEX IF NOT EXISTS idx_store_categories_slug ON store_categories(slug);

-- RLS
ALTER TABLE store_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active store categories"
  ON store_categories FOR SELECT
  USING (is_active = true);

-- ==========================================
-- 2. CATEGORIAS DE PRODUTOS (Hierárquicas)
-- ==========================================

CREATE TABLE IF NOT EXISTS product_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parent_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
  store_category_id UUID REFERENCES store_categories(id),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_emoji TEXT DEFAULT '📦',
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_categories_parent ON product_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_product_categories_slug ON product_categories(slug);

ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active product categories"
  ON product_categories FOR SELECT
  USING (is_active = true);

-- ==========================================
-- 3. EXPANDIR TABELA STORES
-- ==========================================

-- Adicionar colunas de verificação e estatísticas
ALTER TABLE stores 
  ADD COLUMN IF NOT EXISTS store_category_id UUID REFERENCES store_categories(id),
  ADD COLUMN IF NOT EXISTS business_type TEXT DEFAULT 'individual' CHECK (business_type IN ('individual', 'company')),
  ADD COLUMN IF NOT EXISTS cpf_cnpj TEXT,
  ADD COLUMN IF NOT EXISTS business_name TEXT,
  ADD COLUMN IF NOT EXISTS legal_name TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS latitude NUMERIC(10,8),
  ADD COLUMN IF NOT EXISTS longitude NUMERIC(11,8),
  ADD COLUMN IF NOT EXISTS logo_url TEXT,
  ADD COLUMN IF NOT EXISTS banner_url TEXT,
  ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
  
  -- Verificação
  ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'in_review', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES profiles(id),
  
  -- Badges/Selos
  ADD COLUMN IF NOT EXISTS badges TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS badge_count INTEGER DEFAULT 0,
  
  -- Estatísticas
  ADD COLUMN IF NOT EXISTS total_sales INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_products INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_reviews INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS avg_rating NUMERIC(3,2) DEFAULT 5.00,
  ADD COLUMN IF NOT EXISTS response_time_hours INTEGER DEFAULT 24,
  ADD COLUMN IF NOT EXISTS on_time_delivery_rate NUMERIC(5,2) DEFAULT 100.00,
  ADD COLUMN IF NOT EXISTS order_acceptance_rate NUMERIC(5,2) DEFAULT 100.00,
  
  -- Configurações
  ADD COLUMN IF NOT EXISTS min_order_value NUMERIC(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS free_shipping_above NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS accepts_returns BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS return_policy TEXT,
  ADD COLUMN IF NOT EXISTS warranty_info TEXT,
  
  -- Horários
  ADD COLUMN IF NOT EXISTS working_hours JSONB DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_open BOOLEAN DEFAULT true,
  
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Índices adicionais
CREATE INDEX IF NOT EXISTS idx_stores_verified ON stores(is_verified);
CREATE INDEX IF NOT EXISTS idx_stores_category ON stores(store_category_id);
CREATE INDEX IF NOT EXISTS idx_stores_badges ON stores(badges);
CREATE INDEX IF NOT EXISTS idx_stores_rating ON stores(avg_rating DESC);

-- ==========================================
-- 4. EXPANDIR TABELA PRODUCTS
-- ==========================================

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES product_categories(id),
  ADD COLUMN IF NOT EXISTS sku TEXT,
  ADD COLUMN IF NOT EXISTS barcode TEXT,
  ADD COLUMN IF NOT EXISTS brand TEXT,
  ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS video_url TEXT,
  
  -- Especificações
  ADD COLUMN IF NOT EXISTS specifications JSONB DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS highlights TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS whats_in_box TEXT[] DEFAULT '{}',
  
  -- Dimensões e Peso
  ADD COLUMN IF NOT EXISTS weight_kg NUMERIC(10,3),
  ADD COLUMN IF NOT EXISTS width_cm NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS height_cm NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS depth_cm NUMERIC(10,2),
  
  -- Estoque
  ADD COLUMN IF NOT EXISTS min_stock_alert INTEGER DEFAULT 5,
  ADD COLUMN IF NOT EXISTS max_quantity_per_order INTEGER DEFAULT 999,
  ADD COLUMN IF NOT EXISTS stock_status TEXT DEFAULT 'in_stock' CHECK (stock_status IN ('in_stock', 'low_stock', 'out_of_stock', 'pre_order')),
  
  -- Preços
  ADD COLUMN IF NOT EXISTS compare_at_price NUMERIC(10,2), -- Preço "de"
  ADD COLUMN IF NOT EXISTS discount_percentage NUMERIC(5,2),
  ADD COLUMN IF NOT EXISTS cost_price NUMERIC(10,2), -- Custo (privado)
  
  -- Garantia
  ADD COLUMN IF NOT EXISTS has_warranty BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS warranty_months INTEGER,
  ADD COLUMN IF NOT EXISTS warranty_description TEXT,
  
  -- Variações
  ADD COLUMN IF NOT EXISTS has_variations BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS variation_options JSONB DEFAULT '{}', -- {color: ['Red', 'Blue'], size: ['S', 'M', 'L']}
  
  -- Avaliações
  ADD COLUMN IF NOT EXISTS avg_rating NUMERIC(3,2) DEFAULT 5.00,
  ADD COLUMN IF NOT EXISTS total_reviews INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_sales INTEGER DEFAULT 0,
  
  -- SEO
  ADD COLUMN IF NOT EXISTS meta_title TEXT,
  ADD COLUMN IF NOT EXISTS meta_description TEXT,
  ADD COLUMN IF NOT EXISTS slug TEXT,
  
  -- Grocery específico
  ADD COLUMN IF NOT EXISTS expiry_date DATE, -- Para alimentos
  ADD COLUMN IF NOT EXISTS nutritional_info JSONB, -- Tabela nutricional
  ADD COLUMN IF NOT EXISTS allergens TEXT[], -- Alérgenos
  ADD COLUMN IF NOT EXISTS storage_instructions TEXT,
  
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Índices adicionais
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_stock_status ON products(stock_status);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(avg_rating DESC);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);

-- ==========================================
-- 5. VARIAÇÕES DE PRODUTOS
-- ==========================================

CREATE TABLE IF NOT EXISTS product_variations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,
  barcode TEXT,
  name TEXT NOT NULL, -- Ex: "Vermelho - M"
  
  -- Opções de variação
  attributes JSONB NOT NULL, -- {color: 'Red', size: 'M'}
  
  -- Preço específico (pode sobrescrever o preço base)
  price NUMERIC(10,2),
  compare_at_price NUMERIC(10,2),
  
  -- Estoque específico
  stock INTEGER DEFAULT 0,
  
  -- Imagem específica
  image_url TEXT,
  
  -- Peso/dimensões específicas (se difere do produto pai)
  weight_kg NUMERIC(10,3),
  
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_variations_product ON product_variations(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variations_sku ON product_variations(sku);

ALTER TABLE product_variations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available variations"
  ON product_variations FOR SELECT
  USING (is_available = true);

-- ==========================================
-- 6. VERIFICAÇÃO DE LOJAS
-- ==========================================

CREATE TABLE IF NOT EXISTS store_verification_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('cpf', 'cnpj', 'id_front', 'id_back', 'proof_of_address', 'business_license', 'bank_account')),
  document_number TEXT,
  document_url TEXT NOT NULL,
  
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  verified_by UUID REFERENCES profiles(id),
  verified_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  expires_at DATE, -- Para documentos com validade
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_verification_store ON store_verification_documents(store_id);
CREATE INDEX IF NOT EXISTS idx_store_verification_status ON store_verification_documents(status);

ALTER TABLE store_verification_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Store owners can view their documents"
  ON store_verification_documents FOR SELECT
  USING (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

CREATE POLICY "Store owners can upload documents"
  ON store_verification_documents FOR INSERT
  WITH CHECK (store_id IN (SELECT id FROM stores WHERE owner_id = auth.uid()));

-- ==========================================
-- 7. REVIEWS DE PRODUTOS
-- ==========================================

CREATE TABLE IF NOT EXISTS product_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id),
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Avaliação
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  comment TEXT,
  
  -- Detalhes
  pros TEXT[] DEFAULT '{}',
  cons TEXT[] DEFAULT '{}',
  
  -- Evidências
  images TEXT[] DEFAULT '{}',
  video_url TEXT,
  
  -- Verificação
  is_verified_purchase BOOLEAN DEFAULT false,
  
  -- Feedback
  helpful_count INTEGER DEFAULT 0,
  not_helpful_count INTEGER DEFAULT 0,
  
  -- Resposta do vendedor
  seller_response TEXT,
  seller_responded_at TIMESTAMPTZ,
  
  -- Status
  is_approved BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_reviews_product ON product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_customer ON product_reviews(customer_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_rating ON product_reviews(rating DESC);
CREATE INDEX IF NOT EXISTS idx_product_reviews_verified ON product_reviews(is_verified_purchase);

ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved reviews"
  ON product_reviews FOR SELECT
  USING (is_approved = true);

CREATE POLICY "Customers can create reviews"
  ON product_reviews FOR INSERT
  WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Customers can update their own reviews"
  ON product_reviews FOR UPDATE
  USING (customer_id = auth.uid());

-- ==========================================
-- 8. CARRINHO DE COMPRAS (Compartilhado)
-- ==========================================

CREATE TABLE IF NOT EXISTS shopping_cart (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id TEXT, -- Para carrinho de visitantes
  
  -- Item
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variation_id UUID REFERENCES product_variations(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  
  -- Snapshot de preço (no momento da adição)
  price_snapshot NUMERIC(10,2) NOT NULL,
  
  -- Customizações (para produtos customizáveis)
  customizations JSONB DEFAULT '{}',
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, product_id, variation_id) -- Previne duplicatas
);

CREATE INDEX IF NOT EXISTS idx_shopping_cart_user ON shopping_cart(user_id);
CREATE INDEX IF NOT EXISTS idx_shopping_cart_session ON shopping_cart(session_id);
CREATE INDEX IF NOT EXISTS idx_shopping_cart_product ON shopping_cart(product_id);

ALTER TABLE shopping_cart ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their cart"
  ON shopping_cart FOR ALL
  USING (user_id = auth.uid() OR session_id IS NOT NULL);

-- ==========================================
-- 9. MÉTODOS DE ENVIO
-- ==========================================

CREATE TABLE IF NOT EXISTS shipping_methods (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('standard', 'express', 'same_day', 'pickup', 'custom')),
  
  -- Cálculo de frete
  calculation_method TEXT DEFAULT 'fixed' CHECK (calculation_method IN ('fixed', 'weight', 'distance', 'custom')),
  
  -- Preço fixo
  fixed_price NUMERIC(10,2),
  
  -- Por peso
  price_per_kg NUMERIC(10,2),
  
  -- Por distância
  price_per_km NUMERIC(10,2),
  base_distance_km NUMERIC(10,2),
  
  -- Frete grátis
  free_above_value NUMERIC(10,2),
  
  -- Tempo estimado
  estimated_days_min INTEGER,
  estimated_days_max INTEGER,
  
  -- Disponibilidade
  is_active BOOLEAN DEFAULT true,
  available_cities TEXT[], -- NULL = todos
  
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_shipping_methods_store ON shipping_methods(store_id);
CREATE INDEX IF NOT EXISTS idx_shipping_methods_type ON shipping_methods(type);

ALTER TABLE shipping_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active shipping methods"
  ON shipping_methods FOR SELECT
  USING (is_active = true);

-- ==========================================
-- 10. RASTREAMENTO DE PEDIDOS
-- ==========================================

CREATE TABLE IF NOT EXISTS order_tracking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  
  status TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  
  -- Coordenadas (para rastreamento GPS)
  latitude NUMERIC(10,8),
  longitude NUMERIC(11,8),
  
  -- Foto/evidência
  image_url TEXT,
  
  -- Quem atualizou
  updated_by UUID REFERENCES profiles(id),
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_order_tracking_order ON order_tracking(order_id);
CREATE INDEX IF NOT EXISTS idx_order_tracking_created ON order_tracking(created_at DESC);

ALTER TABLE order_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view their order tracking"
  ON order_tracking FOR SELECT
  USING (order_id IN (SELECT id FROM orders WHERE customer_id = auth.uid()));

CREATE POLICY "Stores can update order tracking"
  ON order_tracking FOR INSERT
  WITH CHECK (order_id IN (
    SELECT o.id FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    JOIN stores s ON p.store_id = s.id
    WHERE s.owner_id = auth.uid()
  ));

-- ==========================================
-- 11. FAVORITOS DE PRODUTOS
-- ==========================================

CREATE TABLE IF NOT EXISTS product_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, product_id)
);

CREATE INDEX IF NOT EXISTS idx_product_favorites_user ON product_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_product_favorites_product ON product_favorites(product_id);

ALTER TABLE product_favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their favorites"
  ON product_favorites FOR ALL
  USING (user_id = auth.uid());

-- ==========================================
-- 12. COMPARAÇÃO DE PRODUTOS
-- ==========================================

CREATE TABLE IF NOT EXISTS product_comparisons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  product_ids UUID[] NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_comparisons_user ON product_comparisons(user_id);

ALTER TABLE product_comparisons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their comparisons"
  ON product_comparisons FOR ALL
  USING (user_id = auth.uid());

-- ==========================================
-- 13. INSERIR CATEGORIAS PRÉ-CADASTRADAS
-- ==========================================

-- Categorias de Lojas (E-commerce)
INSERT INTO store_categories (name, slug, type, icon_emoji, display_order) VALUES
('Eletrônicos', 'eletronicos', 'ecommerce', '📱', 1),
('Moda e Acessórios', 'moda-acessorios', 'ecommerce', '👕', 2),
('Casa e Decoração', 'casa-decoracao', 'ecommerce', '🏠', 3),
('Esportes e Fitness', 'esportes-fitness', 'ecommerce', '⚽', 4),
('Beleza e Saúde', 'beleza-saude', 'ecommerce', '💄', 5),
('Livros e Papelaria', 'livros-papelaria', 'ecommerce', '📚', 6),
('Brinquedos e Games', 'brinquedos-games', 'ecommerce', '🎮', 7),
('Automotivo', 'automotivo', 'ecommerce', '🚗', 8),
('Pet Shop', 'pet-shop', 'ecommerce', '🐾', 9)
ON CONFLICT (slug) DO NOTHING;

-- Categorias de Lojas (Supermercado)
INSERT INTO store_categories (name, slug, type, icon_emoji, display_order) VALUES
('Supermercados', 'supermercados', 'grocery', '🛒', 10),
('Açougue', 'acougue', 'grocery', '🥩', 11),
('Padaria', 'padaria', 'grocery', '🍞', 12),
('Hortifruti', 'hortifruti', 'grocery', '🥬', 13),
('Bebidas', 'bebidas', 'grocery', '🧃', 14)
ON CONFLICT (slug) DO NOTHING;

-- Categorias de Produtos (E-commerce - Eletrônicos)
INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Smartphones', 'smartphones', '📱', 1
FROM store_categories WHERE slug = 'eletronicos'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Notebooks', 'notebooks', '💻', 2
FROM store_categories WHERE slug = 'eletronicos'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'TVs', 'tvs', '📺', 3
FROM store_categories WHERE slug = 'eletronicos'
ON CONFLICT (slug) DO NOTHING;

-- Categorias de Produtos (Moda)
INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Roupas Masculinas', 'roupas-masculinas', '👔', 1
FROM store_categories WHERE slug = 'moda-acessorios'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Roupas Femininas', 'roupas-femininas', '👗', 2
FROM store_categories WHERE slug = 'moda-acessorios'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Calçados', 'calcados', '👟', 3
FROM store_categories WHERE slug = 'moda-acessorios'
ON CONFLICT (slug) DO NOTHING;

-- Categorias de Produtos (Supermercado)
INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Carnes', 'carnes', '🥩', 1
FROM store_categories WHERE slug = 'acougue'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Frutas', 'frutas', '🍎', 1
FROM store_categories WHERE slug = 'hortifruti'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Verduras', 'verduras', '🥬', 2
FROM store_categories WHERE slug = 'hortifruti'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Pães', 'paes', '🍞', 1
FROM store_categories WHERE slug = 'padaria'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Refrigerantes', 'refrigerantes', '🥤', 1
FROM store_categories WHERE slug = 'bebidas'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO product_categories (parent_id, store_category_id, name, slug, icon_emoji, display_order)
SELECT NULL, id, 'Cervejas', 'cervejas', '🍺', 2
FROM store_categories WHERE slug = 'bebidas'
ON CONFLICT (slug) DO NOTHING;