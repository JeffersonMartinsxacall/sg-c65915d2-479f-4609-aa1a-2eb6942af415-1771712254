import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Property = Database["public"]["Tables"]["properties"]["Row"];
type PropertyInsert = Database["public"]["Tables"]["properties"]["Insert"];
type PropertyUpdate = Database["public"]["Tables"]["properties"]["Update"];
type RealEstateAgency = Database["public"]["Tables"]["real_estate_agencies"]["Row"];
type RealEstateAgencyInsert = Database["public"]["Tables"]["real_estate_agencies"]["Insert"];
type RealEstateBroker = Database["public"]["Tables"]["real_estate_brokers"]["Row"];
type RealEstateBrokerInsert = Database["public"]["Tables"]["real_estate_brokers"]["Insert"];
type PropertyVisit = Database["public"]["Tables"]["property_visits"]["Row"];
type PropertyVisitInsert = Database["public"]["Tables"]["property_visits"]["Insert"];
type PropertyProposal = Database["public"]["Tables"]["property_proposals"]["Row"];
type PropertyProposalInsert = Database["public"]["Tables"]["property_proposals"]["Insert"];

// ==========================================
// 🏢 SERVIÇO COMPLETO DE IMÓVEIS
// ==========================================

export const realEstateService = {
  // ==========================================
  // VALIDAÇÃO DE CRECI
  // ==========================================

  /**
   * Valida formato do CRECI
   * Formato: 4-7 dígitos + opcional -F (pessoa física) ou -J (jurídica)
   */
  validateCRECI(creci: string, uf: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!creci || creci.trim() === "") {
      errors.push("CRECI é obrigatório");
    } else {
      const creciRegex = /^\d{4,7}(-[FJ])?$/;
      if (!creciRegex.test(creci.trim())) {
        errors.push("CRECI inválido (formato: 12345 ou 12345-F)");
      }
    }

    const validUFs = [
      "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA",
      "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR", "RJ", "RN",
      "RO", "RR", "RS", "SC", "SE", "SP", "TO"
    ];

    if (!uf || !validUFs.includes(uf.toUpperCase())) {
      errors.push("UF inválida");
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  },

  /**
   * Validar CRECI usando função SQL
   */
  async validateCRECIFormat(creci: string, uf: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc("validate_creci_format", {
        p_creci: creci,
        p_uf: uf
      });

      if (error) throw error;
      return data || false;
    } catch (error) {
      console.error("Erro ao validar CRECI:", error);
      return false;
    }
  },

  /**
   * Registrar corretor verificado
   */
  async addVerifiedBroker(data: {
    profileId: string;
    creci: string;
    uf: string;
    fullName: string;
    agencyId?: string;
    specialties?: string[];
    notes?: string;
    verifiedBy: string;
  }): Promise<RealEstateBroker | null> {
    try {
      const { data: broker, error } = await supabase
        .from("real_estate_brokers")
        .insert({
          profile_id: data.profileId,
          creci: data.creci,
          creci_state: data.uf.toUpperCase(),
          full_name: data.fullName,
          agency_id: data.agencyId || null,
          specialties: data.specialties || null,
          is_active: true,
          is_verified: true,
          trust_score: 5,
          verified_by: data.verifiedBy,
          verified_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      return broker;
    } catch (error) {
      console.error("Erro ao adicionar corretor:", error);
      return null;
    }
  },

  /**
   * Buscar corretor verificado
   */
  async getVerifiedBroker(creci: string, uf: string): Promise<RealEstateBroker | null> {
    try {
      const { data, error } = await supabase
        .from("real_estate_brokers")
        .select("*")
        .eq("creci", creci)
        .eq("creci_state", uf.toUpperCase())
        .eq("is_active", true)
        .single();

      if (error) return null;
      return data;
    } catch (error) {
      return null;
    }
  },

  /**
   * Listar corretores
   */
  async getBrokers(filters?: {
    agencyId?: string;
    isActive?: boolean;
    orderBy?: "trust_score" | "total_sales" | "verified_at";
  }): Promise<RealEstateBroker[]> {
    try {
      let query = supabase.from("real_estate_brokers").select("*");

      if (filters?.agencyId) {
        query = query.eq("agency_id", filters.agencyId);
      }

      if (filters?.isActive !== undefined) {
        query = query.eq("is_active", filters.isActive);
      }

      const orderBy = filters?.orderBy || "trust_score";
      query = query.order(orderBy, { ascending: false });

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar corretores:", error);
      return [];
    }
  },

  // ==========================================
  // IMOBILIÁRIAS
  // ==========================================

  /**
   * Criar imobiliária
   */
  async createAgency(data: RealEstateAgencyInsert): Promise<RealEstateAgency | null> {
    try {
      const { data: agency, error } = await supabase
        .from("real_estate_agencies")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return agency;
    } catch (error) {
      console.error("Erro ao criar imobiliária:", error);
      return null;
    }
  },

  /**
   * Buscar imobiliária
   */
  async getAgency(agencyId: string): Promise<RealEstateAgency | null> {
    try {
      const { data, error } = await supabase
        .from("real_estate_agencies")
        .select("*")
        .eq("id", agencyId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Erro ao buscar imobiliária:", error);
      return null;
    }
  },

  /**
   * Listar imobiliárias
   */
  async getAgencies(filters?: {
    cityId?: string;
    isActive?: boolean;
  }): Promise<RealEstateAgency[]> {
    try {
      let query = supabase.from("real_estate_agencies").select("*");

      if (filters?.cityId) {
        query = query.eq("city_id", filters.cityId);
      }

      if (filters?.isActive !== undefined) {
        query = query.eq("is_active", filters.isActive);
      }

      query = query.order("name", { ascending: true });

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar imobiliárias:", error);
      return [];
    }
  },

  /**
   * Atualizar imobiliária
   */
  async updateAgency(agencyId: string, updates: Partial<RealEstateAgencyInsert>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("real_estate_agencies")
        .update(updates)
        .eq("id", agencyId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao atualizar imobiliária:", error);
      return false;
    }
  },

  // ==========================================
  // IMÓVEIS
  // ==========================================

  /**
   * Criar imóvel
   */
  async createProperty(data: PropertyInsert): Promise<Property | null> {
    try {
      const { data: property, error } = await supabase
        .from("properties")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return property;
    } catch (error) {
      console.error("Erro ao criar imóvel:", error);
      return null;
    }
  },

  /**
   * Buscar imóvel
   */
  async getProperty(propertyId: string): Promise<Property | null> {
    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", propertyId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Erro ao buscar imóvel:", error);
      return null;
    }
  },

  /**
   * 🔍 Busca avançada de imóveis com TODOS os filtros
   */
  async searchProperties(filters: {
    cityId?: string;
    isSale?: boolean;
    isRent?: boolean;
    isDailyRent?: boolean;
    propertyType?: Database["public"]["Enums"]["property_type"];
    minSalePrice?: number;
    maxSalePrice?: number;
    minRentPrice?: number;
    maxRentPrice?: number;
    minDailyPrice?: number;
    maxDailyPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    garageSpaces?: number;
    acceptsPets?: boolean;
    minArea?: number;
    maxArea?: number;
    amenities?: string[];
    guarantees?: Database["public"]["Enums"]["guarantee_type"][];
    isFurnished?: boolean;
    isInCondominium?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<Property[]> {
    try {
      let query = supabase
        .from("properties")
        .select("*")
        .eq("is_available", true);

      if (filters.cityId) {
        query = query.eq("city_id", filters.cityId);
      }

      // Modalidades
      if (filters.isSale !== undefined) {
        query = query.eq("is_for_sale", filters.isSale);
      }

      if (filters.isRent !== undefined) {
        query = query.eq("is_for_rent", filters.isRent);
      }

      if (filters.isDailyRent !== undefined) {
        query = query.eq("is_for_daily_rent", filters.isDailyRent);
      }

      // Tipo de imóvel
      if (filters.propertyType) {
        query = query.eq("property_type", filters.propertyType);
      }

      // Preços
      if (filters.minSalePrice !== undefined) {
        query = query.gte("sale_price", filters.minSalePrice);
      }

      if (filters.maxSalePrice !== undefined) {
        query = query.lte("sale_price", filters.maxSalePrice);
      }

      if (filters.minRentPrice !== undefined) {
        query = query.gte("rent_price_monthly", filters.minRentPrice);
      }

      if (filters.maxRentPrice !== undefined) {
        query = query.lte("rent_price_monthly", filters.maxRentPrice);
      }

      if (filters.minDailyPrice !== undefined) {
        query = query.gte("rent_price_daily", filters.minDailyPrice);
      }

      if (filters.maxDailyPrice !== undefined) {
        query = query.lte("rent_price_daily", filters.maxDailyPrice);
      }

      // Características
      if (filters.bedrooms !== undefined) {
        query = query.gte("bedrooms", filters.bedrooms);
      }

      if (filters.bathrooms !== undefined) {
        query = query.gte("bathrooms", filters.bathrooms);
      }

      if (filters.garageSpaces !== undefined) {
        query = query.gte("garage_spaces", filters.garageSpaces);
      }

      // 🐕 DIFERENCIAL: Aceita Pet
      if (filters.acceptsPets !== undefined) {
        query = query.eq("accepts_pets", filters.acceptsPets);
      }

      // Área
      if (filters.minArea !== undefined) {
        query = query.gte("area_sqm", filters.minArea);
      }

      if (filters.maxArea !== undefined) {
        query = query.lte("area_sqm", filters.maxArea);
      }

      // Mobiliado
      if (filters.isFurnished !== undefined) {
        query = query.eq("is_furnished", filters.isFurnished);
      }

      // Condomínio
      if (filters.isInCondominium !== undefined) {
        query = query.eq("is_in_condominium", filters.isInCondominium);
      }

      // Ordenação por preço
      query = query.order("sale_price", { ascending: true, nullsFirst: false });

      // Paginação
      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
      }

      const { data, error } = await query;
      if (error) throw error;

      let results = data || [];

      // Filtros de arrays (em memória)
      if (filters.amenities && filters.amenities.length > 0) {
        results = results.filter(p => {
          const propertyAmenities = p.amenities || [];
          return filters.amenities!.every(a => propertyAmenities.includes(a));
        });
      }

      if (filters.guarantees && filters.guarantees.length > 0) {
        results = results.filter(p => {
          const propertyGuarantees = p.accepted_guarantees || [];
          return filters.guarantees!.some(g => propertyGuarantees.includes(g));
        });
      }

      return results;
    } catch (error) {
      console.error("Erro ao buscar imóveis:", error);
      return [];
    }
  },

  /**
   * Listar imóveis de uma imobiliária
   */
  async getAgencyProperties(agencyId: string): Promise<Property[]> {
    try {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("agency_id", agencyId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar imóveis da imobiliária:", error);
      return [];
    }
  },

  /**
   * Atualizar imóvel
   */
  async updateProperty(propertyId: string, updates: PropertyUpdate): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("properties")
        .update(updates)
        .eq("id", propertyId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao atualizar imóvel:", error);
      return false;
    }
  },

  /**
   * Deletar imóvel
   */
  async deleteProperty(propertyId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("properties")
        .delete()
        .eq("id", propertyId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao deletar imóvel:", error);
      return false;
    }
  },

  // ==========================================
  // VISITAS
  // ==========================================

  /**
   * Agendar visita
   */
  async scheduleVisit(data: PropertyVisitInsert): Promise<PropertyVisit | null> {
    try {
      const { data: visit, error } = await supabase
        .from("property_visits")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return visit;
    } catch (error) {
      console.error("Erro ao agendar visita:", error);
      return null;
    }
  },

  /**
   * Listar visitas de um imóvel
   */
  async getPropertyVisits(propertyId: string): Promise<PropertyVisit[]> {
    try {
      const { data, error } = await supabase
        .from("property_visits")
        .select("*")
        .eq("property_id", propertyId)
        .order("scheduled_date", { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar visitas:", error);
      return [];
    }
  },

  /**
   * Atualizar status da visita
   */
  async updateVisitStatus(visitId: string, status: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("property_visits")
        .update({ status })
        .eq("id", visitId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao atualizar visita:", error);
      return false;
    }
  },

  // ==========================================
  // PROPOSTAS
  // ==========================================

  /**
   * Criar proposta
   */
  async createProposal(data: PropertyProposalInsert): Promise<PropertyProposal | null> {
    try {
      const { data: proposal, error } = await supabase
        .from("property_proposals")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return proposal;
    } catch (error) {
      console.error("Erro ao criar proposta:", error);
      return null;
    }
  },

  /**
   * Listar propostas de um imóvel
   */
  async getPropertyProposals(propertyId: string): Promise<PropertyProposal[]> {
    try {
      const { data, error } = await supabase
        .from("property_proposals")
        .select("*")
        .eq("property_id", propertyId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar propostas:", error);
      return [];
    }
  },

  /**
   * Atualizar status da proposta
   */
  async updateProposalStatus(
    proposalId: string,
    status: string,
    response?: string
  ): Promise<boolean> {
    try {
      const updates: Record<string, any> = { status };
      
      if (response) {
        updates.owner_response = response;
      }

      if (status === "accepted") {
        updates.accepted_at = new Date().toISOString();
      } else if (status === "rejected") {
        updates.rejected_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("property_proposals")
        .update(updates)
        .eq("id", proposalId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao atualizar proposta:", error);
      return false;
    }
  },

  // ==========================================
  // FAVORITOS
  // ==========================================

  /**
   * Adicionar aos favoritos
   */
  async addFavorite(userId: string, propertyId: string, notes?: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("property_favorites")
        .insert({
          user_id: userId,
          property_id: propertyId,
          notes: notes || null
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao adicionar favorito:", error);
      return false;
    }
  },

  /**
   * Remover dos favoritos
   */
  async removeFavorite(userId: string, propertyId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("property_favorites")
        .delete()
        .eq("user_id", userId)
        .eq("property_id", propertyId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao remover favorito:", error);
      return false;
    }
  },

  /**
   * Listar favoritos do usuário
   */
  async getUserFavorites(userId: string): Promise<Property[]> {
    try {
      const { data, error } = await supabase
        .from("property_favorites")
        .select("property_id, properties(*)")
        .eq("user_id", userId);

      if (error) throw error;
      
      // Extrair propriedades do resultado
      return (data || [])
        .map(f => f.properties)
        .filter((p): p is Property => p !== null);
    } catch (error) {
      console.error("Erro ao buscar favoritos:", error);
      return [];
    }
  },

  // ==========================================
  // ESTATÍSTICAS
  // ==========================================

  /**
   * Estatísticas da imobiliária
   */
  async getAgencyStats(agencyId: string): Promise<{
    totalProperties: number;
    activeListings: number;
    totalVisits: number;
    scheduledVisits: number;
    totalProposals: number;
    pendingProposals: number;
  }> {
    try {
      const { count: totalProperties } = await supabase
        .from("properties")
        .select("*", { count: "exact", head: true })
        .eq("agency_id", agencyId);

      const { count: activeListings } = await supabase
        .from("properties")
        .select("*", { count: "exact", head: true })
        .eq("agency_id", agencyId)
        .eq("is_available", true);

      const { data: properties } = await supabase
        .from("properties")
        .select("id")
        .eq("agency_id", agencyId);

      const propertyIds = properties?.map(p => p.id) || [];

      let totalVisits = 0;
      let scheduledVisits = 0;
      let totalProposals = 0;
      let pendingProposals = 0;

      if (propertyIds.length > 0) {
        const { count: visitsCount } = await supabase
          .from("property_visits")
          .select("*", { count: "exact", head: true })
          .in("property_id", propertyIds);

        const { count: scheduledCount } = await supabase
          .from("property_visits")
          .select("*", { count: "exact", head: true })
          .in("property_id", propertyIds)
          .eq("status", "scheduled");

        const { count: proposalsCount } = await supabase
          .from("property_proposals")
          .select("*", { count: "exact", head: true })
          .in("property_id", propertyIds);

        const { count: pendingCount } = await supabase
          .from("property_proposals")
          .select("*", { count: "exact", head: true })
          .in("property_id", propertyIds)
          .eq("status", "pending");

        totalVisits = visitsCount || 0;
        scheduledVisits = scheduledCount || 0;
        totalProposals = proposalsCount || 0;
        pendingProposals = pendingCount || 0;
      }

      return {
        totalProperties: totalProperties || 0,
        activeListings: activeListings || 0,
        totalVisits,
        scheduledVisits,
        totalProposals,
        pendingProposals
      };
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error);
      return {
        totalProperties: 0,
        activeListings: 0,
        totalVisits: 0,
        scheduledVisits: 0,
        totalProposals: 0,
        pendingProposals: 0
      };
    }
  }
};