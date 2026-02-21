import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Property = Database["public"]["Tables"]["properties"]["Row"];
type PropertyInsert = Database["public"]["Tables"]["properties"]["Insert"];
type PropertyUpdate = Database["public"]["Tables"]["properties"]["Update"];
type RealEstateAgency = Database["public"]["Tables"]["real_estate_agencies"]["Row"];
type RealEstateAgencyInsert = Database["public"]["Tables"]["real_estate_agencies"]["Insert"];
type Broker = Database["public"]["Tables"]["brokers"]["Row"];
type BrokerInsert = Database["public"]["Tables"]["brokers"]["Insert"];
type PropertyInquiry = Database["public"]["Tables"]["property_inquiries"]["Row"];
type PropertyInquiryInsert = Database["public"]["Tables"]["property_inquiries"]["Insert"];

// ==========================================
// 🏢 IMOBILIÁRIAS
// ==========================================

export const realEstateService = {
  // ==========================================
  // VALIDAÇÃO DE CRECI
  // ==========================================

  /**
   * Valida formato do CRECI
   * Formato: 4-7 dígitos + opcional -F (pessoa física) ou -J (jurídica)
   * Exemplos: "12345", "123456-F", "1234567-J"
   */
  validateCRECI(creci: string, uf: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Validar CRECI
    if (!creci || creci.trim() === "") {
      errors.push("CRECI é obrigatório");
    } else {
      const creciRegex = /^\d{4,7}(-[FJ])?$/;
      if (!creciRegex.test(creci.trim())) {
        errors.push("CRECI inválido (formato: 12345 ou 12345-F)");
      }
    }

    // Validar UF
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
   * Registrar corretor verificado no cache
   */
  async addVerifiedBroker(data: {
    creci: string;
    uf: string;
    fullName: string;
    agencyId?: string;
    notes?: string;
    verifiedBy: string;
  }): Promise<Broker | null> {
    try {
      const { data: broker, error } = await supabase
        .from("brokers")
        .insert({
          creci: data.creci,
          uf: data.uf,
          full_name: data.fullName,
          agency_id: data.agencyId || null,
          status: "active",
          trust_score: 5,
          listings_count: 0,
          notes: data.notes || null,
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
   * Buscar corretor no cache
   */
  async getVerifiedBroker(creci: string, uf: string): Promise<Broker | null> {
    try {
      const { data, error } = await supabase
        .from("brokers")
        .select("*")
        .eq("creci", creci)
        .eq("uf", uf.toUpperCase())
        .eq("status", "active")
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
    status?: string;
    orderBy?: "trust_score" | "listings_count" | "verified_at";
  }): Promise<Broker[]> {
    try {
      let query = supabase.from("brokers").select("*");

      if (filters?.agencyId) {
        query = query.eq("agency_id", filters.agencyId);
      }

      if (filters?.status) {
        query = query.eq("status", filters.status);
      }

      // Ordenação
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
   * Buscar imóveis com filtros avançados
   */
  async searchProperties(filters: {
    cityId?: string;
    listingType?: "sale" | "rent" | "daily";
    propertyType?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    parkingSpaces?: number;
    acceptsPets?: boolean;
    minArea?: number;
    maxArea?: number;
    amenities?: string[];
    guarantees?: string[];
    furnished?: boolean;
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

      if (filters.listingType) {
        query = query.eq("listing_type", filters.listingType);
      }

      if (filters.propertyType) {
        query = query.eq("property_type", filters.propertyType);
      }

      if (filters.minPrice !== undefined) {
        query = query.gte("price", filters.minPrice);
      }

      if (filters.maxPrice !== undefined) {
        query = query.lte("price", filters.maxPrice);
      }

      if (filters.bedrooms !== undefined) {
        query = query.gte("bedrooms", filters.bedrooms);
      }

      if (filters.bathrooms !== undefined) {
        query = query.gte("bathrooms", filters.bathrooms);
      }

      if (filters.parkingSpaces !== undefined) {
        query = query.gte("parking_spaces", filters.parkingSpaces);
      }

      // 🐕 DIFERENCIAL: Filtro de Pet
      if (filters.acceptsPets !== undefined) {
        query = query.eq("accepts_pets", filters.acceptsPets);
      }

      if (filters.minArea !== undefined) {
        query = query.gte("area_sqm", filters.minArea);
      }

      if (filters.maxArea !== undefined) {
        query = query.lte("area_sqm", filters.maxArea);
      }

      if (filters.furnished !== undefined) {
        query = query.eq("is_furnished", filters.furnished);
      }

      // Ordenação por preço
      query = query.order("price", { ascending: true });

      // Paginação
      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Filtros avançados em memória (arrays)
      let results = data || [];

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
  // CONSULTAS E AGENDAMENTOS
  // ==========================================

  /**
   * Criar consulta/interesse
   */
  async createInquiry(data: PropertyInquiryInsert): Promise<PropertyInquiry | null> {
    try {
      const { data: inquiry, error } = await supabase
        .from("property_inquiries")
        .insert(data)
        .select()
        .single();

      if (error) throw error;
      return inquiry;
    } catch (error) {
      console.error("Erro ao criar consulta:", error);
      return null;
    }
  },

  /**
   * Listar consultas de um imóvel
   */
  async getPropertyInquiries(propertyId: string): Promise<PropertyInquiry[]> {
    try {
      const { data, error } = await supabase
        .from("property_inquiries")
        .select("*")
        .eq("property_id", propertyId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar consultas:", error);
      return [];
    }
  },

  /**
   * Atualizar status da consulta
   */
  async updateInquiryStatus(
    inquiryId: string,
    status: "pending" | "contacted" | "scheduled" | "visited" | "interested" | "negotiating" | "closed" | "cancelled"
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("property_inquiries")
        .update({ status })
        .eq("id", inquiryId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      return false;
    }
  },

  /**
   * Agendar visita
   */
  async scheduleVisit(inquiryId: string, visitDate: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from("property_inquiries")
        .update({
          visit_scheduled_at: visitDate,
          status: "scheduled"
        })
        .eq("id", inquiryId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error("Erro ao agendar visita:", error);
      return false;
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
    totalInquiries: number;
    scheduledVisits: number;
  }> {
    try {
      // Total de imóveis
      const { count: totalProperties } = await supabase
        .from("properties")
        .select("*", { count: "exact", head: true })
        .eq("agency_id", agencyId);

      // Imóveis ativos
      const { count: activeListings } = await supabase
        .from("properties")
        .select("*", { count: "exact", head: true })
        .eq("agency_id", agencyId)
        .eq("is_available", true);

      // Consultas totais
      const { data: properties } = await supabase
        .from("properties")
        .select("id")
        .eq("agency_id", agencyId);

      const propertyIds = properties?.map(p => p.id) || [];

      let totalInquiries = 0;
      let scheduledVisits = 0;

      if (propertyIds.length > 0) {
        const { count: inquiriesCount } = await supabase
          .from("property_inquiries")
          .select("*", { count: "exact", head: true })
          .in("property_id", propertyIds);

        const { count: visitsCount } = await supabase
          .from("property_inquiries")
          .select("*", { count: "exact", head: true })
          .in("property_id", propertyIds)
          .eq("status", "scheduled");

        totalInquiries = inquiriesCount || 0;
        scheduledVisits = visitsCount || 0;
      }

      return {
        totalProperties: totalProperties || 0,
        activeListings: activeListings || 0,
        totalInquiries,
        scheduledVisits
      };
    } catch (error) {
      console.error("Erro ao buscar estatísticas:", error);
      return {
        totalProperties: 0,
        activeListings: 0,
        totalInquiries: 0,
        scheduledVisits: 0
      };
    }
  }
};