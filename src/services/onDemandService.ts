import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type ServiceCategory = Database["public"]["Tables"]["service_categories"]["Row"];
type ServiceProvider = Database["public"]["Tables"]["service_providers"]["Row"];
type ServiceListing = Database["public"]["Tables"]["service_listings"]["Row"];
type ServiceBooking = Database["public"]["Tables"]["service_bookings"]["Row"];
type ServiceReview = Database["public"]["Tables"]["service_reviews"]["Row"];
type ProviderDocument = Database["public"]["Tables"]["provider_documents"]["Row"];
type ProviderBadge = Database["public"]["Tables"]["provider_badges"]["Row"];
type ProviderPortfolio = Database["public"]["Tables"]["provider_portfolios"]["Row"];

type BadgeType = Database["public"]["Enums"]["badge_type"];
type DocumentType = Database["public"]["Enums"]["document_type"];
type BookingStatus = Database["public"]["Enums"]["booking_status"];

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
  },

  // Buscar categorias populares (com mais prestadores)
  async getPopularCategories(limit = 6): Promise<ServiceCategory[]> {
    const { data, error } = await supabase
      .from("service_categories")
      .select("*, service_listings(count)")
      .eq("is_active", true)
      .order("service_listings(count)", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching popular categories:", error);
      throw error;
    }

    return data || [];
  }
};

// ==========================================
// PRESTADORES DE SERVIÇO
// ==========================================

export const serviceProviders = {
  // Criar perfil de prestador
  async createProvider(data: {
    userId: string;
    businessName: string;
    description: string;
    phone: string;
    email: string;
    address?: Record<string, unknown>;
    coverageArea?: string[];
    profilePhoto?: string;
    businessHours?: Record<string, unknown>;
  }): Promise<ServiceProvider> {
    const { data: provider, error } = await supabase
      .from("service_providers")
      .insert({
        user_id: data.userId,
        business_name: data.businessName,
        description: data.description,
        phone: data.phone,
        email: data.email,
        address: data.address || null,
        coverage_area: data.coverageArea || null,
        profile_photo_url: data.profilePhoto || null,
        business_hours: data.businessHours || null,
        is_verified: false,
        is_active: true,
        average_rating: 0,
        total_reviews: 0,
        total_jobs: 0,
        completion_rate: 0,
        response_time_minutes: null
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating provider:", error);
      throw error;
    }

    return provider;
  },

  // Buscar prestador por ID
  async getProvider(providerId: string): Promise<ServiceProvider | null> {
    const { data, error } = await supabase
      .from("service_providers")
      .select("*")
      .eq("id", providerId)
      .single();

    if (error) {
      console.error("Error fetching provider:", error);
      return null;
    }

    return data;
  },

  // Buscar prestador por usuário
  async getProviderByUser(userId: string): Promise<ServiceProvider | null> {
    const { data, error } = await supabase
      .from("service_providers")
      .select("*")
      .eq("user_id", userId)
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
    data: Partial<{
      businessName: string;
      description: string;
      phone: string;
      email: string;
      address: Record<string, unknown>;
      coverageArea: string[];
      profilePhoto: string;
      businessHours: Record<string, unknown>;
      isActive: boolean;
    }>
  ): Promise<ServiceProvider> {
    const updateData: Record<string, unknown> = {};
    
    if (data.businessName) updateData.business_name = data.businessName;
    if (data.description) updateData.description = data.description;
    if (data.phone) updateData.phone = data.phone;
    if (data.email) updateData.email = data.email;
    if (data.address) updateData.address = data.address;
    if (data.coverageArea) updateData.coverage_area = data.coverageArea;
    if (data.profilePhoto) updateData.profile_photo_url = data.profilePhoto;
    if (data.businessHours) updateData.business_hours = data.businessHours;
    if (data.isActive !== undefined) updateData.is_active = data.isActive;

    const { data: provider, error } = await supabase
      .from("service_providers")
      .update(updateData)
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
    categoryId?: string;
    city?: string;
    minRating?: number;
    isVerified?: boolean;
    hasBadge?: BadgeType;
    searchQuery?: string;
    sortBy?: "rating" | "reviews" | "jobs" | "response_time";
    limit?: number;
    offset?: number;
  }): Promise<ServiceProvider[]> {
    let query = supabase
      .from("service_providers")
      .select("*")
      .eq("is_active", true);

    if (filters.minRating) {
      query = query.gte("average_rating", filters.minRating);
    }

    if (filters.isVerified) {
      query = query.eq("is_verified", true);
    }

    if (filters.searchQuery) {
      query = query.or(
        `business_name.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`
      );
    }

    // Ordenação
    switch (filters.sortBy) {
      case "rating":
        query = query.order("average_rating", { ascending: false });
        break;
      case "reviews":
        query = query.order("total_reviews", { ascending: false });
        break;
      case "jobs":
        query = query.order("total_jobs", { ascending: false });
        break;
      case "response_time":
        query = query.order("response_time_minutes", { ascending: true });
        break;
      default:
        query = query.order("average_rating", { ascending: false });
    }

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
  },

  // Atualizar estatísticas do prestador (automático após cada job)
  async updateProviderStats(providerId: string): Promise<void> {
    // Buscar reviews
    const { data: reviews } = await supabase
      .from("service_reviews")
      .select("rating")
      .eq("provider_id", providerId);

    // Buscar bookings
    const { data: bookings } = await supabase
      .from("service_bookings")
      .select("status")
      .eq("provider_id", providerId);

    const totalReviews = reviews?.length || 0;
    const averageRating = totalReviews > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0;

    const totalJobs = bookings?.filter(b => b.status === "completed").length || 0;
    const completionRate = bookings && bookings.length > 0
      ? (totalJobs / bookings.length) * 100
      : 0;

    await supabase
      .from("service_providers")
      .update({
        average_rating: averageRating,
        total_reviews: totalReviews,
        total_jobs: totalJobs,
        completion_rate: completionRate
      })
      .eq("id", providerId);
  }
};

// ==========================================
// BADGES E CONQUISTAS
// ==========================================

export const providerBadges = {
  // Buscar badges de um prestador
  async getProviderBadges(providerId: string): Promise<ProviderBadge[]> {
    const { data, error } = await supabase
      .from("provider_badges")
      .select("*")
      .eq("provider_id", providerId)
      .order("earned_at", { ascending: false });

    if (error) {
      console.error("Error fetching badges:", error);
      throw error;
    }

    return data || [];
  },

  // Atribuir badge a um prestador
  async awardBadge(
    providerId: string,
    badgeType: BadgeType,
    reason?: string
  ): Promise<ProviderBadge> {
    // Verificar se já possui o badge
    const { data: existing } = await supabase
      .from("provider_badges")
      .select("*")
      .eq("provider_id", providerId)
      .eq("badge_type", badgeType)
      .single();

    if (existing) {
      return existing;
    }

    const { data: badge, error } = await supabase
      .from("provider_badges")
      .insert({
        provider_id: providerId,
        badge_type: badgeType,
        reason: reason || null
      })
      .select()
      .single();

    if (error) {
      console.error("Error awarding badge:", error);
      throw error;
    }

    return badge;
  },

  // Verificar e atribuir badges automaticamente
  async checkAndAwardBadges(providerId: string): Promise<void> {
    const provider = await serviceProviders.getProvider(providerId);
    if (!provider) return;

    // Badge: Verificado (is_verified = true)
    if (provider.is_verified) {
      await this.awardBadge(providerId, "verified", "Documentos verificados");
    }

    // Badge: Top Rated (rating >= 4.8 e 50+ reviews)
    if (provider.average_rating >= 4.8 && provider.total_reviews >= 50) {
      await this.awardBadge(providerId, "top_rated", "Avaliação 4.8+ com 50+ reviews");
    }

    // Badge: Pro (100+ jobs completados)
    if (provider.total_jobs >= 100) {
      await this.awardBadge(providerId, "pro", "100+ trabalhos completados");
    }

    // Badge: Elite (500+ jobs, rating 4.9+, completion rate 95%+)
    if (
      provider.total_jobs >= 500 &&
      provider.average_rating >= 4.9 &&
      provider.completion_rate >= 95
    ) {
      await this.awardBadge(providerId, "elite", "500+ jobs, rating 4.9+, 95%+ completion");
    }

    // Badge: Fast Response (tempo de resposta < 30 min)
    if (provider.response_time_minutes && provider.response_time_minutes < 30) {
      await this.awardBadge(providerId, "fast_response", "Resposta em menos de 30 minutos");
    }

    // Badge: Rising Star (30+ jobs nos últimos 3 meses, rating 4.5+)
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const { data: recentBookings } = await supabase
      .from("service_bookings")
      .select("id")
      .eq("provider_id", providerId)
      .eq("status", "completed")
      .gte("created_at", threeMonthsAgo.toISOString());

    if (recentBookings && recentBookings.length >= 30 && provider.average_rating >= 4.5) {
      await this.awardBadge(providerId, "rising_star", "30+ jobs nos últimos 3 meses");
    }
  }
};

// ==========================================
// DOCUMENTOS E VALIDAÇÃO
// ==========================================

export const providerDocuments = {
  // Enviar documento
  async uploadDocument(data: {
    providerId: string;
    documentType: DocumentType;
    documentNumber: string;
    fileUrl: string;
    expiryDate?: string;
  }): Promise<ProviderDocument> {
    const { data: document, error } = await supabase
      .from("provider_documents")
      .insert({
        provider_id: data.providerId,
        document_type: data.documentType,
        document_number: data.documentNumber,
        file_url: data.fileUrl,
        expiry_date: data.expiryDate || null,
        is_verified: false,
        verified_at: null,
        verified_by: null,
        rejection_reason: null
      })
      .select()
      .single();

    if (error) {
      console.error("Error uploading document:", error);
      throw error;
    }

    return document;
  },

  // Buscar documentos de um prestador
  async getProviderDocuments(providerId: string): Promise<ProviderDocument[]> {
    const { data, error } = await supabase
      .from("provider_documents")
      .select("*")
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching documents:", error);
      throw error;
    }

    return data || [];
  },

  // Verificar documento (admin/city manager)
  async verifyDocument(
    documentId: string,
    verifiedBy: string,
    isApproved: boolean,
    rejectionReason?: string
  ): Promise<ProviderDocument> {
    const { data: document, error } = await supabase
      .from("provider_documents")
      .update({
        is_verified: isApproved,
        verified_at: isApproved ? new Date().toISOString() : null,
        verified_by: isApproved ? verifiedBy : null,
        rejection_reason: rejectionReason || null
      })
      .eq("id", documentId)
      .select()
      .single();

    if (error) {
      console.error("Error verifying document:", error);
      throw error;
    }

    // Se aprovado, verificar se todos os documentos estão OK
    if (isApproved && document) {
      await this.checkProviderVerification(document.provider_id);
    }

    return document;
  },

  // Verificar se prestador pode ser marcado como verificado
  async checkProviderVerification(providerId: string): Promise<void> {
    const { data: documents } = await supabase
      .from("provider_documents")
      .select("*")
      .eq("provider_id", providerId);

    if (!documents || documents.length === 0) return;

    // Verificar se possui pelo menos CPF/CNPJ e comprovante de endereço verificados
    const hasCPFOrCNPJ = documents.some(
      d => (d.document_type === "cpf" || d.document_type === "cnpj") && d.is_verified
    );
    const hasProofOfAddress = documents.some(
      d => d.document_type === "proof_of_address" && d.is_verified
    );

    if (hasCPFOrCNPJ && hasProofOfAddress) {
      await supabase
        .from("service_providers")
        .update({ is_verified: true })
        .eq("id", providerId);

      // Atribuir badge de verificado
      await providerBadges.awardBadge(providerId, "verified", "Documentos verificados");
    }
  }
};

// ==========================================
// PORTFOLIO
// ==========================================

export const providerPortfolio = {
  // Adicionar item ao portfolio
  async addPortfolioItem(data: {
    providerId: string;
    title: string;
    description?: string;
    imageUrls: string[];
    categoryId?: string;
    completedAt?: string;
  }): Promise<ProviderPortfolio> {
    const { data: item, error } = await supabase
      .from("provider_portfolios")
      .insert({
        provider_id: data.providerId,
        title: data.title,
        description: data.description || null,
        image_urls: data.imageUrls,
        category_id: data.categoryId || null,
        completed_at: data.completedAt || new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding portfolio item:", error);
      throw error;
    }

    return item;
  },

  // Buscar portfolio de um prestador
  async getProviderPortfolio(providerId: string): Promise<ProviderPortfolio[]> {
    const { data, error } = await supabase
      .from("provider_portfolios")
      .select("*")
      .eq("provider_id", providerId)
      .order("completed_at", { ascending: false });

    if (error) {
      console.error("Error fetching portfolio:", error);
      throw error;
    }

    return data || [];
  },

  // Deletar item do portfolio
  async deletePortfolioItem(itemId: string): Promise<void> {
    const { error } = await supabase
      .from("provider_portfolios")
      .delete()
      .eq("id", itemId);

    if (error) {
      console.error("Error deleting portfolio item:", error);
      throw error;
    }
  }
};

// ==========================================
// LISTAGENS DE SERVIÇOS
// ==========================================

export const serviceListings = {
  // Criar listagem de serviço
  async createListing(data: {
    providerId: string;
    categoryId: string;
    title: string;
    description: string;
    priceType: "fixed" | "hourly" | "quote";
    basePrice?: number;
    priceRange?: Record<string, unknown>;
    duration?: number;
    serviceArea?: string[];
  }): Promise<ServiceListing> {
    const { data: listing, error } = await supabase
      .from("service_listings")
      .insert({
        provider_id: data.providerId,
        category_id: data.categoryId,
        title: data.title,
        description: data.description,
        price_type: data.priceType,
        base_price: data.basePrice || null,
        price_range: data.priceRange || null,
        estimated_duration_minutes: data.duration || null,
        service_area: data.serviceArea || null,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating listing:", error);
      throw error;
    }

    return listing;
  },

  // Buscar listagens de um prestador
  async getProviderListings(providerId: string): Promise<ServiceListing[]> {
    const { data, error } = await supabase
      .from("service_listings")
      .select("*, service_categories(*)")
      .eq("provider_id", providerId)
      .eq("is_active", true);

    if (error) {
      console.error("Error fetching listings:", error);
      throw error;
    }

    return data || [];
  },

  // Buscar listagens por categoria
  async getListingsByCategory(
    categoryId: string,
    filters?: {
      city?: string;
      minRating?: number;
      maxPrice?: number;
      priceType?: "fixed" | "hourly" | "quote";
    }
  ): Promise<ServiceListing[]> {
    let query = supabase
      .from("service_listings")
      .select("*, service_providers(*), service_categories(*)")
      .eq("category_id", categoryId)
      .eq("is_active", true);

    if (filters?.maxPrice) {
      query = query.lte("base_price", filters.maxPrice);
    }

    if (filters?.priceType) {
      query = query.eq("price_type", filters.priceType);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching listings by category:", error);
      throw error;
    }

    return data || [];
  },

  // Atualizar listagem
  async updateListing(
    listingId: string,
    data: Partial<{
      title: string;
      description: string;
      basePrice: number;
      priceRange: Record<string, unknown>;
      duration: number;
      isActive: boolean;
    }>
  ): Promise<ServiceListing> {
    const updateData: Record<string, unknown> = {};
    
    if (data.title) updateData.title = data.title;
    if (data.description) updateData.description = data.description;
    if (data.basePrice) updateData.base_price = data.basePrice;
    if (data.priceRange) updateData.price_range = data.priceRange;
    if (data.duration) updateData.estimated_duration_minutes = data.duration;
    if (data.isActive !== undefined) updateData.is_active = data.isActive;

    const { data: listing, error } = await supabase
      .from("service_listings")
      .update(updateData)
      .eq("id", listingId)
      .select()
      .single();

    if (error) {
      console.error("Error updating listing:", error);
      throw error;
    }

    return listing;
  }
};

// ==========================================
// AGENDAMENTOS
// ==========================================

export const serviceBookings = {
  // Criar agendamento
  async createBooking(data: {
    listingId: string;
    providerId: string;
    customerId: string;
    scheduledDate: string;
    scheduledTime: string;
    customerAddress: Record<string, unknown>;
    customerNotes?: string;
    estimatedPrice?: number;
  }): Promise<ServiceBooking> {
    const { data: booking, error } = await supabase
      .from("service_bookings")
      .insert({
        listing_id: data.listingId,
        provider_id: data.providerId,
        customer_id: data.customerId,
        scheduled_date: data.scheduledDate,
        scheduled_time: data.scheduledTime,
        customer_address: data.customerAddress,
        customer_notes: data.customerNotes || null,
        estimated_price: data.estimatedPrice || null,
        final_price: null,
        status: "pending",
        payment_status: "pending",
        cancelled_by: null,
        cancellation_reason: null,
        completed_at: null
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
      .select("*, service_listings(*), service_providers(*)")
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
    status?: BookingStatus
  ): Promise<ServiceBooking[]> {
    let query = supabase
      .from("service_bookings")
      .select("*, service_listings(*)")
      .eq("provider_id", providerId);

    if (status) {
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

  // Atualizar status do agendamento
  async updateBookingStatus(
    bookingId: string,
    status: BookingStatus,
    finalPrice?: number
  ): Promise<ServiceBooking> {
    const updateData: Record<string, unknown> = { status };

    if (status === "completed") {
      updateData.completed_at = new Date().toISOString();
      if (finalPrice) {
        updateData.final_price = finalPrice;
      }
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

    // Se completado, atualizar estatísticas do prestador
    if (status === "completed" && booking) {
      await serviceProviders.updateProviderStats(booking.provider_id);
      await providerBadges.checkAndAwardBadges(booking.provider_id);
    }

    return booking;
  },

  // Cancelar agendamento
  async cancelBooking(
    bookingId: string,
    cancelledBy: string,
    reason: string
  ): Promise<ServiceBooking> {
    const { data: booking, error } = await supabase
      .from("service_bookings")
      .update({
        status: "cancelled",
        cancelled_by: cancelledBy,
        cancellation_reason: reason
      })
      .eq("id", bookingId)
      .select()
      .single();

    if (error) {
      console.error("Error cancelling booking:", error);
      throw error;
    }

    return booking;
  }
};

// ==========================================
// REVIEWS E AVALIAÇÕES
// ==========================================

export const serviceReviews = {
  // Criar review
  async createReview(data: {
    bookingId: string;
    providerId: string;
    customerId: string;
    rating: number;
    comment?: string;
    photoUrls?: string[];
    isVerified?: boolean;
  }): Promise<ServiceReview> {
    // Validar rating (1-5)
    if (data.rating < 1 || data.rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    const { data: review, error } = await supabase
      .from("service_reviews")
      .insert({
        booking_id: data.bookingId,
        provider_id: data.providerId,
        customer_id: data.customerId,
        rating: data.rating,
        comment: data.comment || null,
        photo_urls: data.photoUrls || null,
        is_verified: data.isVerified || false,
        provider_response: null,
        provider_response_at: null
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating review:", error);
      throw error;
    }

    // Atualizar estatísticas do prestador
    if (review) {
      await serviceProviders.updateProviderStats(data.providerId);
      await providerBadges.checkAndAwardBadges(data.providerId);
    }

    return review;
  },

  // Buscar reviews de um prestador
  async getProviderReviews(
    providerId: string,
    filters?: {
      minRating?: number;
      verified?: boolean;
      withPhotos?: boolean;
    }
  ): Promise<ServiceReview[]> {
    let query = supabase
      .from("service_reviews")
      .select("*")
      .eq("provider_id", providerId);

    if (filters?.minRating) {
      query = query.gte("rating", filters.minRating);
    }

    if (filters?.verified) {
      query = query.eq("is_verified", true);
    }

    if (filters?.withPhotos) {
      query = query.not("photo_urls", "is", null);
    }

    query = query.order("created_at", { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching reviews:", error);
      throw error;
    }

    return data || [];
  },

  // Prestador responde a review
  async respondToReview(
    reviewId: string,
    providerId: string,
    response: string
  ): Promise<ServiceReview> {
    const { data: review, error } = await supabase
      .from("service_reviews")
      .update({
        provider_response: response,
        provider_response_at: new Date().toISOString()
      })
      .eq("id", reviewId)
      .eq("provider_id", providerId)
      .select()
      .single();

    if (error) {
      console.error("Error responding to review:", error);
      throw error;
    }

    return review;
  },

  // Estatísticas de reviews
  async getReviewStats(providerId: string): Promise<{
    averageRating: number;
    totalReviews: number;
    ratingDistribution: { [key: number]: number };
  }> {
    const { data: reviews } = await supabase
      .from("service_reviews")
      .select("rating")
      .eq("provider_id", providerId);

    if (!reviews || reviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }

    const totalReviews = reviews.length;
    const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews;

    const distribution: { [key: number]: number } = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(r => {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    });

    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews,
      ratingDistribution: distribution
    };
  }
};

// ==========================================
// ESTATÍSTICAS DO PRESTADOR
// ==========================================

export const providerStats = {
  // Dashboard completo do prestador
  async getProviderDashboard(providerId: string): Promise<{
    overview: {
      totalJobs: number;
      activeBookings: number;
      pendingBookings: number;
      averageRating: number;
      totalReviews: number;
      completionRate: number;
      monthlyEarnings: number;
    };
    badges: ProviderBadge[];
    recentReviews: ServiceReview[];
    upcomingBookings: ServiceBooking[];
  }> {
    const provider = await serviceProviders.getProvider(providerId);
    const badges = await providerBadges.getProviderBadges(providerId);
    const reviews = await serviceReviews.getProviderReviews(providerId);
    const allBookings = await serviceBookings.getProviderBookings(providerId);

    const activeBookings = allBookings.filter(
      b => b.status === "confirmed" || b.status === "in_progress"
    );
    const pendingBookings = allBookings.filter(b => b.status === "pending");
    const upcomingBookings = allBookings
      .filter(b => b.status === "confirmed")
      .slice(0, 5);

    // Calcular ganhos mensais
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const monthlyBookings = allBookings.filter(
      b =>
        b.status === "completed" &&
        b.completed_at &&
        new Date(b.completed_at) >= thisMonth
    );
    const monthlyEarnings = monthlyBookings.reduce(
      (sum, b) => sum + (b.final_price || b.estimated_price || 0),
      0
    );

    return {
      overview: {
        totalJobs: provider?.total_jobs || 0,
        activeBookings: activeBookings.length,
        pendingBookings: pendingBookings.length,
        averageRating: provider?.average_rating || 0,
        totalReviews: provider?.total_reviews || 0,
        completionRate: provider?.completion_rate || 0,
        monthlyEarnings
      },
      badges,
      recentReviews: reviews.slice(0, 5),
      upcomingBookings
    };
  }
};