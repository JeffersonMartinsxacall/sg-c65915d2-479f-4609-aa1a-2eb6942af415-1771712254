import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type VerifiedDoctor = Database["public"]["Tables"]["verified_doctors"]["Row"];
type CrmValidationLog = Database["public"]["Tables"]["crm_validation_logs"]["Row"];

interface CrmValidationResult {
  isValid: boolean;
  formatted: string | null;
  state: string | null;
  confidence: "high" | "medium" | "low";
  doctor?: VerifiedDoctor;
  issues: string[];
  warnings: string[];
  portalUrl?: string;
}

/**
 * ESTADOS BRASILEIROS VÁLIDOS PARA CRM
 */
const VALID_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

/**
 * REGEX PARA VALIDAÇÃO DE CRM
 * Formato aceito: 6-7 dígitos + espaço/hífen opcional + 2 letras (UF)
 * Exemplos válidos: "123456/SP", "123456 SP", "123456-SP", "123456SP"
 */
const CRM_REGEX = /^(\d{6,7})[\s\/-]?([A-Z]{2})$/i;

export const crmValidationService = {
  /**
   * VALIDAÇÃO COMPLETA DE CRM
   * 1. Valida formato com regex
   * 2. Verifica UF
   * 3. Busca no cache de médicos verificados
   * 4. Retorna score de confiança
   */
  async validateCrm(crmInput: string): Promise<CrmValidationResult> {
    const issues: string[] = [];
    const warnings: string[] = [];

    // Normalizar entrada (remover espaços extras, uppercase)
    const normalized = crmInput.trim().toUpperCase();

    // 1. VALIDAÇÃO DE FORMATO
    const match = normalized.match(CRM_REGEX);
    
    if (!match) {
      issues.push("Formato de CRM inválido. Use: 123456/SP ou 123456 SP");
      return {
        isValid: false,
        formatted: null,
        state: null,
        confidence: "low",
        issues,
        warnings
      };
    }

    const [, number, state] = match;
    const formatted = `${number}/${state}`;

    // 2. VALIDAÇÃO DE UF
    if (!VALID_STATES.includes(state)) {
      issues.push(`Estado inválido: ${state}. Verifique a UF.`);
      return {
        isValid: false,
        formatted,
        state,
        confidence: "low",
        issues,
        warnings
      };
    }

    // 3. BUSCAR NO CACHE DE MÉDICOS VERIFICADOS
    const { data: doctor, error } = await supabase
      .from("verified_doctors")
      .select("*")
      .eq("crm_number", number)
      .eq("crm_state", state)
      .maybeSingle();

    if (error) {
      console.error("Erro ao buscar médico verificado:", error);
      warnings.push("Não foi possível verificar no cache local");
    }

    // 4. CALCULAR CONFIANÇA
    let confidence: "high" | "medium" | "low" = "low";
    
    if (doctor) {
      if (doctor.trust_score >= 80) {
        confidence = "high";
      } else if (doctor.trust_score >= 50) {
        confidence = "medium";
      } else {
        confidence = "low";
        warnings.push("Médico com poucas verificações anteriores");
      }

      if (!doctor.is_active) {
        issues.push("⚠️ CRM marcado como INATIVO no sistema");
        confidence = "low";
      }
    } else {
      confidence = "medium";
      warnings.push("Primeira vez que vemos este CRM - Validação manual recomendada");
    }

    // URL para consulta manual no portal CFM
    const portalUrl = `https://portal.cfm.org.br/busca-medicos/?nome=&crm=${number}&uf=${state}`;

    // Registrar validação
    await this.logValidation({
      crmNumber: number,
      crmState: state,
      isValid: issues.length === 0,
      confidence,
      method: doctor ? "cache" : "format",
      validatorId: null // Será preenchido quando houver usuário logado
    });

    return {
      isValid: issues.length === 0,
      formatted,
      state,
      confidence,
      doctor: doctor || undefined,
      issues,
      warnings,
      portalUrl
    };
  },

  /**
   * ADICIONAR MÉDICO VERIFICADO AO CACHE
   * Chamado quando farmacêutico confirma que CRM é válido
   */
  async addVerifiedDoctor(data: {
    crmNumber: string;
    crmState: string;
    fullName: string;
    specialties?: string[];
    validatedBy: string; // ID do farmacêutico
  }) {
    const { data: doctor, error } = await supabase
      .from("verified_doctors")
      .upsert({
        crm_number: data.crmNumber,
        crm_state: data.crmState,
        full_name: data.fullName,
        specialties: data.specialties || [],
        is_active: true,
        trust_score: 50, // Score inicial médio
        total_prescriptions: 1,
        last_validated_by: data.validatedBy,
        last_validated_at: new Date().toISOString()
      }, {
        onConflict: "crm_number,crm_state"
      })
      .select()
      .single();

    if (error) {
      console.error("Erro ao adicionar médico verificado:", error);
      throw error;
    }

    return doctor;
  },

  /**
   * INCREMENTAR CONFIANÇA DO MÉDICO
   * Chamado quando uma receita deste médico é aprovada
   */
  async incrementDoctorTrust(crmNumber: string, crmState: string) {
    const { error } = await supabase.rpc("increment_doctor_trust", {
      p_crm_number: crmNumber,
      p_crm_state: crmState
    });

    if (error) {
      console.error("Erro ao incrementar confiança:", error);
      throw error;
    }
  },

  /**
   * MARCAR MÉDICO COMO INATIVO
   * Chamado quando farmacêutico detecta CRM inválido/cassado
   */
  async markDoctorInactive(crmNumber: string, crmState: string, reason?: string) {
    const { error } = await supabase
      .from("verified_doctors")
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq("crm_number", crmNumber)
      .eq("crm_state", crmState);

    if (error) {
      console.error("Erro ao marcar médico como inativo:", error);
      throw error;
    }

    // Registrar motivo no log
    if (reason) {
      await this.logValidation({
        crmNumber,
        crmState,
        isValid: false,
        confidence: "low",
        method: "manual",
        validatorId: null,
        notes: `Marcado como inativo: ${reason}`
      });
    }
  },

  /**
   * BUSCAR MÉDICO VERIFICADO
   */
  async getVerifiedDoctor(crmNumber: string, crmState: string) {
    const { data, error } = await supabase
      .from("verified_doctors")
      .select("*")
      .eq("crm_number", crmNumber)
      .eq("crm_state", crmState)
      .maybeSingle();

    if (error) {
      console.error("Erro ao buscar médico:", error);
      return null;
    }

    return data;
  },

  /**
   * LISTAR MÉDICOS VERIFICADOS
   */
  async listVerifiedDoctors(filters?: {
    state?: string;
    isActive?: boolean;
    minTrustScore?: number;
  }) {
    let query = supabase
      .from("verified_doctors")
      .select("*")
      .order("trust_score", { ascending: false });

    if (filters?.state) {
      query = query.eq("crm_state", filters.state);
    }

    if (filters?.isActive !== undefined) {
      query = query.eq("is_active", filters.isActive);
    }

    if (filters?.minTrustScore !== undefined) {
      query = query.gte("trust_score", filters.minTrustScore);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Erro ao listar médicos:", error);
      return [];
    }

    return data || [];
  },

  /**
   * REGISTRAR VALIDAÇÃO NO LOG
   */
  async logValidation(data: {
    crmNumber: string;
    crmState: string;
    isValid: boolean;
    confidence: "high" | "medium" | "low";
    method: "format" | "cache" | "manual" | "api";
    validatorId: string | null;
    notes?: string;
  }) {
    const { error } = await supabase
      .from("crm_validation_logs")
      .insert({
        crm_number: data.crmNumber,
        crm_state: data.crmState,
        is_valid: data.isValid,
        validation_method: data.method,
        validator_id: data.validatorId,
        validation_notes: data.notes,
        validation_metadata: {
          confidence: data.confidence,
          timestamp: new Date().toISOString()
        }
      });

    if (error) {
      console.error("Erro ao registrar log de validação:", error);
    }
  },

  /**
   * OBTER HISTÓRICO DE VALIDAÇÕES DE UM CRM
   */
  async getValidationHistory(crmNumber: string, crmState: string) {
    const { data, error } = await supabase
      .from("crm_validation_logs")
      .select("*")
      .eq("crm_number", crmNumber)
      .eq("crm_state", crmState)
      .order("validated_at", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Erro ao buscar histórico:", error);
      return [];
    }

    return data || [];
  },

  /**
   * ESTATÍSTICAS DE VALIDAÇÃO
   */
  async getValidationStats() {
    // Total de médicos verificados
    const { count: totalDoctors } = await supabase
      .from("verified_doctors")
      .select("*", { count: "exact", head: true });

    // Médicos ativos
    const { count: activeDoctors } = await supabase
      .from("verified_doctors")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true);

    // Médicos com alta confiança (>= 80)
    const { count: highTrust } = await supabase
      .from("verified_doctors")
      .select("*", { count: "exact", head: true })
      .gte("trust_score", 80);

    // Total de validações realizadas
    const { count: totalValidations } = await supabase
      .from("crm_validation_logs")
      .select("*", { count: "exact", head: true });

    return {
      totalDoctors: totalDoctors || 0,
      activeDoctors: activeDoctors || 0,
      highTrustDoctors: highTrust || 0,
      totalValidations: totalValidations || 0
    };
  },

  /**
   * EXTRAIR CRM DE TEXTO (para OCR)
   * Encontra padrões de CRM em texto livre
   */
  extractCrmFromText(text: string): string[] {
    const matches = text.matchAll(/(\d{6,7})[\s\/-]?([A-Z]{2})/gi);
    const crms: string[] = [];

    for (const match of matches) {
      const [, number, state] = match;
      if (VALID_STATES.includes(state.toUpperCase())) {
        crms.push(`${number}/${state.toUpperCase()}`);
      }
    }

    return [...new Set(crms)]; // Remover duplicatas
  },

  /**
   * SUGERIR CORREÇÕES PARA CRM INVÁLIDO
   */
  suggestCorrections(crmInput: string): string[] {
    const suggestions: string[] = [];
    const normalized = crmInput.trim().toUpperCase();

    // Tentar detectar separadores incorretos
    const withSlash = normalized.replace(/[\s-]/g, "/");
    if (withSlash.match(CRM_REGEX)) {
      suggestions.push(withSlash);
    }

    // Tentar separar número de UF se estiver junto
    const separated = normalized.replace(/(\d{6,7})([A-Z]{2})/, "$1/$2");
    if (separated !== normalized && separated.match(CRM_REGEX)) {
      suggestions.push(separated);
    }

    // Corrigir UFs comuns escritas errado
    const ufCorrections: Record<string, string> = {
      "S0": "SP", // Zero por O
      "O0": "SP",
      "RJ0": "RJ",
      "MG0": "MG"
    };

    for (const [wrong, correct] of Object.entries(ufCorrections)) {
      if (normalized.includes(wrong)) {
        const corrected = normalized.replace(wrong, correct);
        if (corrected.match(CRM_REGEX)) {
          suggestions.push(corrected);
        }
      }
    }

    return [...new Set(suggestions)];
  }
};