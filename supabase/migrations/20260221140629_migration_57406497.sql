-- ==========================================
-- SISTEMA DE VALIDAÇÃO DE CRM
-- ==========================================

-- Tabela de médicos verificados (cache local)
CREATE TABLE IF NOT EXISTS verified_doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crm TEXT NOT NULL,
  uf CHAR(2) NOT NULL,
  full_name TEXT NOT NULL,
  specialties TEXT[], -- Array de especialidades
  status TEXT DEFAULT 'active', -- active, inactive, suspended
  verification_source TEXT, -- 'manual', 'portal_cfm', 'patient_feedback'
  verified_by UUID REFERENCES profiles(id), -- Quem verificou
  verified_at TIMESTAMPTZ DEFAULT NOW(),
  trust_score INTEGER DEFAULT 0, -- Incrementa a cada receita aprovada
  last_prescription_date TIMESTAMPTZ,
  total_prescriptions INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(crm, uf)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_verified_doctors_crm_uf ON verified_doctors(crm, uf);
CREATE INDEX IF NOT EXISTS idx_verified_doctors_trust_score ON verified_doctors(trust_score DESC);

-- Tabela de validações de CRM (log de tentativas)
CREATE TABLE IF NOT EXISTS crm_validation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crm TEXT NOT NULL,
  uf CHAR(2) NOT NULL,
  validation_result TEXT, -- 'valid_format', 'invalid_format', 'verified', 'not_found'
  confidence_score DECIMAL(3,2), -- 0.00 a 1.00
  validation_method TEXT, -- 'regex', 'cache', 'manual', 'portal_scrape'
  prescription_id UUID REFERENCES digital_prescriptions(id),
  validated_by UUID REFERENCES profiles(id),
  validation_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_validation_logs_prescription ON crm_validation_logs(prescription_id);
CREATE INDEX IF NOT EXISTS idx_crm_validation_logs_crm_uf ON crm_validation_logs(crm, uf);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_verified_doctors_updated_at
  BEFORE UPDATE ON verified_doctors
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE verified_doctors IS 'Cache local de médicos verificados para acelerar validação de CRM';
COMMENT ON TABLE crm_validation_logs IS 'Log de todas as tentativas de validação de CRM';
COMMENT ON COLUMN verified_doctors.trust_score IS 'Score de confiança baseado em receitas aprovadas (incrementa automaticamente)';
COMMENT ON COLUMN crm_validation_logs.confidence_score IS 'Confiança na validação (0.00 = baixa, 1.00 = alta)';

-- ==========================================
-- RLS POLICIES
-- ==========================================

ALTER TABLE verified_doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_validation_logs ENABLE ROW LEVEL SECURITY;

-- Verified Doctors
CREATE POLICY "Anyone can view verified doctors"
  ON verified_doctors FOR SELECT
  USING (true);

CREATE POLICY "Pharmacists can manage verified doctors"
  ON verified_doctors FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'pharmacist'
    )
  );

-- Validation Logs
CREATE POLICY "Users can view their own validation logs"
  ON crm_validation_logs FOR SELECT
  USING (validated_by = auth.uid() OR prescription_id IN (
    SELECT id FROM digital_prescriptions WHERE customer_id = auth.uid()
  ));

CREATE POLICY "Pharmacists can view all validation logs"
  ON crm_validation_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'pharmacist'
    )
  );

CREATE POLICY "System can insert validation logs"
  ON crm_validation_logs FOR INSERT
  WITH CHECK (true);

-- ==========================================
-- FUNÇÕES SQL UTILITÁRIAS
-- ==========================================

-- Função para verificar se CRM está no cache
CREATE OR REPLACE FUNCTION check_verified_doctor(p_crm TEXT, p_uf CHAR(2))
RETURNS TABLE (
  is_verified BOOLEAN,
  doctor_name TEXT,
  trust_score INTEGER,
  specialties TEXT[],
  status TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    true AS is_verified,
    vd.full_name,
    vd.trust_score,
    vd.specialties,
    vd.status
  FROM verified_doctors vd
  WHERE vd.crm = p_crm AND vd.uf = p_uf
  LIMIT 1;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::TEXT, 0, NULL::TEXT[], NULL::TEXT;
  END IF;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION check_verified_doctor IS 'Verifica se CRM está no cache de médicos confiáveis';

-- Função para incrementar trust score após aprovação
CREATE OR REPLACE FUNCTION increment_doctor_trust(p_crm TEXT, p_uf CHAR(2))
RETURNS void AS $$
BEGIN
  UPDATE verified_doctors
  SET 
    trust_score = trust_score + 1,
    total_prescriptions = total_prescriptions + 1,
    last_prescription_date = NOW()
  WHERE crm = p_crm AND uf = p_uf;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION increment_doctor_trust IS 'Incrementa score de confiança após aprovação de receita';