-- ==========================================
-- MÓDULO DE FARMÁCIA - TABELAS
-- ==========================================

-- Tabela de Medicamentos
CREATE TABLE IF NOT EXISTS medications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pharmacy_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  active_ingredient TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  category medication_category NOT NULL DEFAULT 'otc',
  description TEXT,
  indications TEXT,
  contraindications TEXT,
  dosage_form TEXT, -- comprimido, cápsula, xarope, etc.
  concentration TEXT, -- 500mg, 10mg/ml, etc.
  package_size TEXT, -- caixa com 20 comprimidos, frasco 100ml, etc.
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  min_stock_alert INTEGER DEFAULT 10,
  barcode TEXT UNIQUE,
  image_url TEXT,
  requires_prescription BOOLEAN GENERATED ALWAYS AS (category != 'otc') STORED,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Receitas Digitais
CREATE TABLE IF NOT EXISTS digital_prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  pharmacy_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  pharmacist_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  prescription_image_url TEXT NOT NULL,
  status prescription_status NOT NULL DEFAULT 'pending',
  ocr_raw_text TEXT,
  extracted_data JSONB,
  doctor_name TEXT,
  doctor_crm TEXT,
  prescription_date DATE,
  expiry_date DATE,
  approval_notes TEXT,
  rejection_reason TEXT,
  approved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Pedidos de Farmácia
CREATE TABLE IF NOT EXISTS pharmacy_orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  pharmacy_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  prescription_id UUID REFERENCES digital_prescriptions(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status pharmacy_order_status NOT NULL DEFAULT 'pending_payment',
  delivery_type TEXT NOT NULL CHECK (delivery_type IN ('delivery', 'pickup')),
  delivery_address TEXT,
  delivery_lat DOUBLE PRECISION,
  delivery_lng DOUBLE PRECISION,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending',
  special_instructions TEXT,
  estimated_delivery_time TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_medications_pharmacy ON medications(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_medications_category ON medications(category);
CREATE INDEX IF NOT EXISTS idx_medications_name ON medications(name);
CREATE INDEX IF NOT EXISTS idx_medications_barcode ON medications(barcode);
CREATE INDEX IF NOT EXISTS idx_digital_prescriptions_customer ON digital_prescriptions(customer_id);
CREATE INDEX IF NOT EXISTS idx_digital_prescriptions_pharmacy ON digital_prescriptions(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_digital_prescriptions_status ON digital_prescriptions(status);
CREATE INDEX IF NOT EXISTS idx_pharmacy_orders_customer ON pharmacy_orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_orders_pharmacy ON pharmacy_orders(pharmacy_id);
CREATE INDEX IF NOT EXISTS idx_pharmacy_orders_status ON pharmacy_orders(status);
CREATE INDEX IF NOT EXISTS idx_pharmacy_orders_driver ON pharmacy_orders(driver_id);

COMMENT ON TABLE medications IS 'Catálogo de medicamentos disponíveis em cada farmácia';
COMMENT ON TABLE digital_prescriptions IS 'Receitas médicas digitalizadas com OCR e validação';
COMMENT ON TABLE pharmacy_orders IS 'Pedidos de medicamentos com ou sem receita';