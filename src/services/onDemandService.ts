import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// Tipos baseados nas tabelas reais do banco
type ServiceCategory = Database["public"]["Tables"]["service_categories"]["Row"];
type ServiceProvider = Database["public"]["Tables"]["service_providers"]["Row"];
type ServicePricing = Database["public"]["Tables"]["service_pricing"]["Row"]; // Antigo ServiceListing
type ServiceBooking = Database["public"]["Tables"]["service_bookings"]["Row"];
type ServiceReview = Database["public"]["Tables"]["service_reviews"]["Row"];
type ProviderCertification = Database["public"]["Tables"]["provider_certifications"]["Row"]; // Antigo ProviderDocument
type ServicePortfolio = Database["public"]["Tables"]["service_portfolio"]["Row"]; // Antigo ProviderPortfolio

// Enums (se disponíveis no gerador de tipos, senão strings literais)
type BookingStatus = Database["public"]["Enums"]["order_status"] | "pending" | "confirmed" | "completed" | "cancelled" | "in_progress";

// ==========================================
// CATEGORIAS E SUBCATEGORIAS
// ==========================================

export const serviceCategories = {
  // Buscar todas as categorias principais
  async getMainCategories(): Promise<ServiceCategory[]> {
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .is("parent_id", null)
      .eq("is_active", true)
      .order("display_order");

    if (error) {
      console.error("Error fetching main categories:", error);
      throw error;
    }

    return data || [];
  },

  // Buscar subcategorias de uma categoria
  async getSubcategories(parentId: string): Promise<ServiceCategory[]> {
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .eq("parent_id", parentId)
      .eq("is_active", true)
      .order("display_order");

    if (error) {
      console.error("Error fetching subcategories:", error);
      throw error;
    }

    return data || [];
  },

  // Buscar categoria por slug
  async getCategoryBySlug(slug: string): Promise<ServiceCategory | null> {
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .single();

    if (error) {
      console.error("Error fetching category:", error);
      return null;
    }

    return data;
  },

  // Buscar toda a árvore de categorias (com subcategorias)
  async getCategoryTree(): Promise<(ServiceCategory & { subcategories: ServiceCategory[] })[]> {
    const mainCategories = await this.getMainCategories();
    
    const tree = await Promise.all(
      mainCategories.map(async (category) => {
        const subcategories = await this.getSubcategories(category.id);
        return { ...category, subcategories };
      })
    );

    return tree;
  }
};

// ==========================================
// PRESTADORES DE SERVIÇO
// ==========================================

export const serviceProviders = {
  // Criar perfil de prestador
  async createProvider(data: {
    profileId: string;
    cityId: string;
    serviceCategory: string; // Slug ou nome
    subcategoryId?: string;
    businessName: string;
    description: string;
    phone: string;
    email: string;
    basePrice?: number;
    hourlyRate?: number;
    serviceAreaRadius?: number;
  }): Promise<ServiceProvider> {
    const { data: provider, error } = await supabase
      .from("service_providers")
      .insert({
        profile_id: data.profileId,
        city_id: data.cityId,
        service_category: data.serviceCategory,
        subcategory_id: data.subcategoryId || null,
        business_name: data.businessName,
        description: data.description,
        phone: data.phone,
        email: data.email,
        base_price: data.basePrice || null,
        hourly_rate: data.hourlyRate || null,
        service_area_radius: data.serviceAreaRadius || 10,
        is_verified: false,
        is_active: true, // Mapeado de is_available ou similar se existir
        rating: 5.0,
        total_reviews: 0,
        badges: []
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating provider:", error);
      throw error;
    }

    return provider;
  },

  async getProviderStats(providerId: string) {
    try {
      // Obter contagem de agendamentos
      const { count: scheduledBookings } = await supabase
        .from("service_bookings")
        .select("*", { count: "exact", head: true })
        .eq("provider_id", providerId)
        .eq("status", "pending");
      
      return {
        scheduledBookings: scheduledBookings || 0
      };
    } catch (error) {
      console.error("Error fetching provider stats:", error);
      return { scheduledBookings: 0 };
    }
  },

  // Buscar prestador por ID
  async getProvider(providerId: string): Promise<ServiceProvider | null> {
    const { data, error } = await supabase
      .from("service_providers")
      .select(`
        *,
        service_categories!service_providers_subcategory_id_fkey (*)
      `)
      .eq("id", providerId)
      .single();

    if (error) {
      console.error("Error fetching provider:", error);
      return null;
    }

    return data;
  },

  // Buscar prestador por usuário (profile_id)
  async getProviderByUser(profileId: string): Promise<ServiceProvider | null> {
    const { data, error } = await supabase
      .from("service_providers")
      .select("*")
      .eq("profile_id", profileId)
      .single();

    if (error) {
      console.error("Error fetching provider by user:", error);
      return null;
    }

    return data;
  },

  // Atualizar prestador
  async updateProvider(
    providerId: string,
    data: Partial<ServiceProvider>
  ): Promise<ServiceProvider> {
    const { data: provider, error } = await supabase
      .from("service_providers")
      .update(data)
      .eq("id", providerId)
      .select()
      .single();

    if (error) {
      console.error("Error updating provider:", error);
      throw error;
    }

    return provider;
  },

  // Buscar prestadores com filtros
  async searchProviders(filters: {
    subcategoryId?: string;
    cityId?: string;
    minRating?: number;
    isVerified?: boolean;
    searchQuery?: string;
    limit?: number;
    offset?: number;
  }): Promise<ServiceProvider[]> {
    let query = supabase
      .from("service_providers")
      .select("*, profiles!service_providers_profile_id_fkey(full_name, avatar_url)")
      .eq("is_available", true);

    if (filters.subcategoryId) {
      query = query.eq("subcategory_id", filters.subcategoryId);
    }
    
    if (filters.cityId) {
      query = query.eq("city_id", filters.cityId);
    }

    if (filters.minRating) {
      query = query.gte("rating", filters.minRating);
    }

    if (filters.isVerified) {
      query = query.eq("is_verified", true);
    }

    if (filters.searchQuery) {
      query = query.or(
        `business_name.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`
      );
    }

    query = query.order("rating", { ascending: false });

    if (filters.limit) {
      query = query.limit(filters.limit);
    }

    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error searching providers:", error);
      throw error;
    }

    return data || [];
  }
};

// ==========================================
// BADGES (Gerenciado via coluna array)
// ==========================================

export const providerBadges = {
  // Buscar badges (lê do array na tabela provider)
  async getProviderBadges(providerId: string): Promise<string[]> {
    const provider = await serviceProviders.getProvider(providerId);
    return provider?.badges || [];
  },

  // Adicionar badge (atualiza array)
  async awardBadge(providerId: string, badge: string): Promise<string[]> {
    const currentBadges = await this.getProviderBadges(providerId);
    if (currentBadges.includes(badge)) return currentBadges;

    const newBadges = [...currentBadges, badge];
    
    const { data, error } = await supabase
      .from("service_providers")
      .update({ 
        badges: newBadges,
        badge_count: newBadges.length
      })
      .eq("id", providerId)
      .select("badges")
      .single();

    if (error) {
      console.error("Error awarding badge:", error);
      throw error;
    }

    return data?.badges || [];
  }
};

// ==========================================
// DOCUMENTOS / CERTIFICAÇÕES
// ==========================================

export const providerCertifications = {
  // Enviar documento
  async uploadCertification(data: {
    providerId: string;
    type: string;
    name: string;
    documentUrl: string;
    documentNumber?: string;
  }): Promise<ProviderCertification> {
    const { data: cert, error } = await supabase
      .from("provider_certifications")
      .insert({
        provider_id: data.providerId,
        certification_type: data.type,
        certification_name: data.name,
        document_url: data.documentUrl,
        document_number: data.documentNumber || null,
        is_verified: false
      })
      .select()
      .single();

    if (error) {
      console.error("Error uploading certification:", error);
      throw error;
    }

    return cert;
  },

  // Buscar documentos
  async getProviderCertifications(providerId: string): Promise<ProviderCertification[]> {
    const { data, error } = await supabase
      .from("provider_certifications")
      .select("*")
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching certifications:", error);
      throw error;
    }

    return data || [];
  }
};

// ==========================================
// PORTFOLIO
// ==========================================

export const providerPortfolio = {
  // Adicionar item
  async addPortfolioItem(data: {
    providerId: string;
    title: string;
    description?: string;
    imageUrls: string[];
    categoryId?: string;
  }): Promise<ServicePortfolio> {
    const { data: item, error } = await supabase
      .from("service_portfolio")
      .insert({
        provider_id: data.providerId,
        title: data.title,
        description: data.description || null,
        images: data.imageUrls,
        category_id: data.categoryId || null
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding portfolio item:", error);
      throw error;
    }

    return item;
  },

  // Buscar portfolio
  async getProviderPortfolio(providerId: string): Promise<ServicePortfolio[]> {
    const { data, error } = await supabase
      .from("service_portfolio")
      .select("*")
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching portfolio:", error);
      throw error;
    }

    return data || [];
  }
};

// ==========================================
// PREÇOS E SERVIÇOS (service_pricing)
// ==========================================

export const servicePricing = {
  // Criar serviço na tabela de preços
  async createServicePricing(data: {
    providerId: string;
    categoryId?: string;
    serviceName: string;
    description?: string;
    unit: string; // hora, dia, serviço
    basePrice: number;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<ServicePricing> {
    const { data: pricing, error } = await supabase
      .from("service_pricing")
      .insert({
        provider_id: data.providerId,
        category_id: data.categoryId || null,
        service_name: data.serviceName,
        description: data.description || null,
        unit: data.unit,
        base_price: data.basePrice,
        min_price: data.minPrice || null,
        max_price: data.maxPrice || null,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating service pricing:", error);
      throw error;
    }

    return pricing;
  },

  // Buscar tabela de preços do prestador
  async getProviderPricing(providerId: string): Promise<ServicePricing[]> {
    const { data, error } = await supabase
      .from("service_pricing")
      .select("*")
      .eq("provider_id", providerId)
      .eq("is_active", true)
      .order("display_order");

    if (error) {
      console.error("Error fetching pricing:", error);
      throw error;
    }

    return data || [];
  }
};

// ==========================================
// AGENDAMENTOS
// ==========================================

export const serviceBookings = {
  // Criar agendamento
  async createBooking(data: {
    customerId: string;
    providerId: string;
    cityId: string;
    serviceCategory: string; // Nome da categoria principal para ref
    subcategoryId?: string;
    servicePricingId?: string;
    description: string;
    address: string;
    scheduledDate: string;
    estimatedPrice?: number;
  }): Promise<ServiceBooking> {
    const { data: booking, error } = await supabase
      .from("service_bookings")
      .insert({
        customer_id: data.customerId,
        provider_id: data.providerId,
        city_id: data.cityId,
        service_category: data.serviceCategory,
        subcategory_id: data.subcategoryId || null,
        service_pricing_id: data.servicePricingId || null,
        description: data.description,
        address: data.address,
        scheduled_date: data.scheduledDate,
        estimated_price: data.estimatedPrice || null,
        status: "pending"
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating booking:", error);
      throw error;
    }

    return booking;
  },

  // Buscar agendamentos do cliente
  async getCustomerBookings(customerId: string): Promise<ServiceBooking[]> {
    const { data, error } = await supabase
      .from("service_bookings")
      .select(`
        *,
        service_providers (*),
        service_pricing (*)
      `)
      .eq("customer_id", customerId)
      .order("scheduled_date", { ascending: false });

    if (error) {
      console.error("Error fetching customer bookings:", error);
      throw error;
    }

    return data || [];
  },

  // Buscar agendamentos do prestador
  async getProviderBookings(
    providerId: string,
    status?: string
  ): Promise<ServiceBooking[]> {
    let query = supabase
      .from("service_bookings")
      .select(`
        *,
        profiles!service_bookings_customer_id_fkey (full_name, phone, avatar_url),
        service_pricing (*)
      `)
      .eq("provider_id", providerId);

    if (status) {
      // @ts-expect-error - Status type compatibility with DB enum
      query = query.eq("status", status);
    }

    query = query.order("scheduled_date", { ascending: true });

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching provider bookings:", error);
      throw error;
    }

    return data || [];
  },

  // Atualizar status
  async updateBookingStatus(
    bookingId: string,
    status: string, // Cast to proper enum in DB
    finalPrice?: number
  ): Promise<ServiceBooking> {
    const updateData: any = { status }; // Using any to bypass strict enum check on client

    if (status === "completed") {
      updateData.completed_at = new Date().toISOString();
      if (finalPrice) updateData.final_price = finalPrice;
    }

    const { data: booking, error } = await supabase
      .from("service_bookings")
      .update(updateData)
      .eq("id", bookingId)
      .select()
      .single();

    if (error) {
      console.error("Error updating booking status:", error);
      throw error;
    }

    return booking;
  }
};

// ==========================================
// REVIEWS
// ==========================================

export const serviceReviews = {
  // Criar review
  async createReview(data: {
    bookingId: string;
    providerId: string;
    customerId: string;
    rating: number;
    comment?: string;
    pros?: string[];
  }): Promise<ServiceReview> {
    const { data: review, error } = await supabase
      .from("service_reviews")
      .insert({
        booking_id: data.bookingId,
        provider_id: data.providerId,
        customer_id: data.customerId,
        overall_rating: data.rating,
        comment: data.comment || null,
        pros: data.pros || null,
        is_verified_booking: true
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating review:", error);
      throw error;
    }

    return review;
  },

  // Buscar reviews de um prestador
  async getProviderReviews(providerId: string): Promise<ServiceReview[]> {
    const { data, error } = await supabase
      .from("service_reviews")
      .select(`
        *,
        profiles!service_reviews_customer_id_fkey (full_name, avatar_url)
      `)
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching reviews:", error);
      throw error;
    }

    return data || [];
  }
};