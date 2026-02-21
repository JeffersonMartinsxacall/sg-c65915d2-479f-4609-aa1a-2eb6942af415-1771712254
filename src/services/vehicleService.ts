import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type VehicleBrand = Database["public"]["Tables"]["vehicle_brands"]["Row"];
type VehicleModel = Database["public"]["Tables"]["vehicle_models"]["Row"];
type VehicleVersion = Database["public"]["Tables"]["vehicle_versions"]["Row"];
type VehicleListing = Database["public"]["Tables"]["vehicle_listings"]["Row"];
type VehicleInspection = Database["public"]["Tables"]["vehicle_inspections"]["Row"];
type VehicleHistory = Database["public"]["Tables"]["vehicle_history"]["Row"];
type VehicleRental = Database["public"]["Tables"]["vehicle_rentals"]["Row"];
type VehicleTestDrive = Database["public"]["Tables"]["vehicle_test_drives"]["Row"];
type VehicleOffer = Database["public"]["Tables"]["vehicle_offers"]["Row"];

// ==========================================
// TABELA FIPE API
// ==========================================

interface FipePrice {
  brand: string;
  model: string;
  year: number;
  price: number;
  month: string;
  fipeCode: string;
}

export const fipeService = {
  // Consultar preço na Tabela Fipe
  async getFipePrice(
    brandId: string,
    modelId: string,
    year: number
  ): Promise<FipePrice | null> {
    try {
      // Buscar dados do veículo
      const { data: brand } = await supabase
        .from("vehicle_brands")
        .select("name, fipe_code")
        .eq("id", brandId)
        .single();

      const { data: model } = await supabase
        .from("vehicle_models")
        .select("name, fipe_code")
        .eq("id", modelId)
        .single();

      if (!brand?.fipe_code || !model?.fipe_code) {
        return null;
      }

      // API Fipe paralela (gratuita)
      // https://deividfortuna.github.io/fipe/
      const fipeApiUrl = `https://parallelum.com.br/fipe/api/v1`;
      
      // Tipo 1 = carros, 2 = motos, 3 = caminhões
      const vehicleType = 1;
      
      // Consultar preço
      const response = await fetch(
        `${fipeApiUrl}/carros/marcas/${brand.fipe_code}/modelos/${model.fipe_code}/anos/${year}-1`
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();

      return {
        brand: brand.name,
        model: model.name,
        year,
        price: parseFloat(data.Valor.replace(/[R$.\s]/g, "").replace(",", ".")),
        month: data.MesReferencia,
        fipeCode: data.CodigoFipe
      };
    } catch (error) {
      console.error("Error fetching Fipe price:", error);
      return null;
    }
  },

  // Calcular desvio do preço em relação à Fipe
  calculatePriceDeviation(askingPrice: number, fipePrice: number): {
    percentage: number;
    difference: number;
    status: "below" | "at" | "above";
  } {
    const difference = askingPrice - fipePrice;
    const percentage = ((difference / fipePrice) * 100);

    let status: "below" | "at" | "above" = "at";
    if (percentage < -5) status = "below";
    if (percentage > 5) status = "above";

    return {
      percentage: Math.round(percentage * 10) / 10,
      difference,
      status
    };
  }
};

// ==========================================
// MARCAS, MODELOS E VERSÕES
// ==========================================

export const vehicleData = {
  // Buscar todas as marcas
  async getBrands(type?: string): Promise<VehicleBrand[]> {
    try {
      let query = supabase
        .from("vehicle_brands")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (type) {
        query = query.eq("vehicle_type", type);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching brands:", error);
      throw error;
    }
  },

  // Buscar modelos de uma marca
  async getModels(brandId: string): Promise<VehicleModel[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_models")
        .select("*")
        .eq("brand_id", brandId)
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching models:", error);
      throw error;
    }
  },

  // Buscar versões de um modelo
  async getVersions(modelId: string): Promise<VehicleVersion[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_versions")
        .select("*")
        .eq("model_id", modelId)
        .eq("is_active", true)
        .order("name");

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching versions:", error);
      throw error;
    }
  },

  // Buscar marca por slug
  async getBrandBySlug(slug: string): Promise<VehicleBrand | null> {
    try {
      const { data, error } = await supabase
        .from("vehicle_brands")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error fetching brand:", error);
      return null;
    }
  },

  // Buscar modelo por slug
  async getModelBySlug(slug: string): Promise<VehicleModel | null> {
    try {
      const { data, error } = await supabase
        .from("vehicle_models")
        .select("*")
        .eq("slug", slug)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error fetching model:", error);
      return null;
    }
  }
};

// ==========================================
// ANÚNCIOS DE VEÍCULOS
// ==========================================

export const vehicleListings = {
  // Criar anúncio
  async createListing(data: {
    ownerId: string;
    brandId: string;
    modelId: string;
    versionId?: string;
    yearManufacture: number;
    yearModel: number;
    listingType: "sale" | "rent" | "both";
    salePrice?: number;
    dailyRentPrice?: number;
    monthlyRentPrice?: number;
    mileage: number;
    color: string;
    fuelType: string;
    transmission: string;
    doors?: number;
    description: string;
    features?: string[];
    images: string[];
    city: string;
    state: string;
    licensePlate?: string;
  }): Promise<VehicleListing> {
    try {
      const { data: listing, error } = await supabase
        .from("vehicle_listings")
        .insert({
          owner_id: data.ownerId,
          brand_id: data.brandId,
          model_id: data.modelId,
          version_id: data.versionId,
          year_manufacture: data.yearManufacture,
          year_model: data.yearModel,
          listing_type: data.listingType,
          sale_price: data.salePrice,
          daily_rent_price: data.dailyRentPrice,
          monthly_rent_price: data.monthlyRentPrice,
          mileage: data.mileage,
          color: data.color,
          fuel_type: data.fuelType,
          transmission: data.transmission,
          doors: data.doors,
          description: data.description,
          features: data.features,
          images: data.images,
          city: data.city,
          state: data.state,
          license_plate: data.licensePlate,
          status: "active"
        })
        .select()
        .single();

      if (error) throw error;
      return listing;
    } catch (error) {
      console.error("Error creating listing:", error);
      throw error;
    }
  },

  // Buscar anúncios com filtros
  async searchListings(filters: {
    listingType?: "sale" | "rent" | "both";
    brandId?: string;
    modelId?: string;
    minYear?: number;
    maxYear?: number;
    minPrice?: number;
    maxPrice?: number;
    maxMileage?: number;
    fuelType?: string;
    transmission?: string;
    city?: string;
    state?: string;
    features?: string[];
    limit?: number;
    offset?: number;
  }): Promise<VehicleListing[]> {
    try {
      let query = supabase
        .from("vehicle_listings")
        .select(`
          *,
          vehicle_brands!inner(name, slug, logo_url),
          vehicle_models!inner(name, slug),
          vehicle_versions(name, engine, horsepower)
        `)
        .eq("status", "active");

      if (filters.listingType) {
        query = query.or(`listing_type.eq.${filters.listingType},listing_type.eq.both`);
      }

      if (filters.brandId) {
        query = query.eq("brand_id", filters.brandId);
      }

      if (filters.modelId) {
        query = query.eq("model_id", filters.modelId);
      }

      if (filters.minYear) {
        query = query.gte("year_model", filters.minYear);
      }

      if (filters.maxYear) {
        query = query.lte("year_model", filters.maxYear);
      }

      if (filters.maxMileage) {
        query = query.lte("mileage", filters.maxMileage);
      }

      if (filters.fuelType) {
        query = query.eq("fuel_type", filters.fuelType);
      }

      if (filters.transmission) {
        query = query.eq("transmission", filters.transmission);
      }

      if (filters.city) {
        query = query.ilike("city", `%${filters.city}%`);
      }

      if (filters.state) {
        query = query.eq("state", filters.state);
      }

      // Filtro de preço (considera venda ou aluguel)
      if (filters.minPrice || filters.maxPrice) {
        if (filters.listingType === "rent") {
          if (filters.minPrice) {
            query = query.gte("daily_rent_price", filters.minPrice);
          }
          if (filters.maxPrice) {
            query = query.lte("daily_rent_price", filters.maxPrice);
          }
        } else {
          if (filters.minPrice) {
            query = query.gte("sale_price", filters.minPrice);
          }
          if (filters.maxPrice) {
            query = query.lte("sale_price", filters.maxPrice);
          }
        }
      }

      query = query.order("created_at", { ascending: false });

      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 20) - 1);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error searching listings:", error);
      throw error;
    }
  },

  // Buscar anúncio específico
  async getListing(listingId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from("vehicle_listings")
        .select(`
          *,
          vehicle_brands!inner(name, slug, logo_url, country),
          vehicle_models!inner(name, slug, category),
          vehicle_versions(name, engine, horsepower, fuel_economy_city, fuel_economy_highway),
          vehicle_inspections(
            id,
            inspection_date,
            overall_rating,
            mechanical_rating,
            bodywork_rating,
            interior_rating,
            is_approved,
            inspector_notes
          ),
          vehicle_history(
            id,
            event_type,
            event_date,
            description,
            mileage_at_event
          )
        `)
        .eq("id", listingId)
        .single();

      if (error) throw error;

      // Incrementar views
      await supabase.rpc("increment_listing_views", { listing_id: listingId });

      return data;
    } catch (error) {
      console.error("Error fetching listing:", error);
      throw error;
    }
  },

  // Atualizar anúncio
  async updateListing(
    listingId: string,
    data: Partial<VehicleListing>
  ): Promise<VehicleListing> {
    try {
      const { data: listing, error } = await supabase
        .from("vehicle_listings")
        .update(data)
        .eq("id", listingId)
        .select()
        .single();

      if (error) throw error;
      return listing;
    } catch (error) {
      console.error("Error updating listing:", error);
      throw error;
    }
  },

  // Deletar anúncio
  async deleteListing(listingId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from("vehicle_listings")
        .delete()
        .eq("id", listingId);

      if (error) throw error;
    } catch (error) {
      console.error("Error deleting listing:", error);
      throw error;
    }
  },

  // Buscar anúncios do usuário
  async getUserListings(ownerId: string): Promise<VehicleListing[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_listings")
        .select(`
          *,
          vehicle_brands!inner(name, slug, logo_url),
          vehicle_models!inner(name, slug)
        `)
        .eq("owner_id", ownerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching user listings:", error);
      throw error;
    }
  }
};

// ==========================================
// VISTORIAS
// ==========================================

export const vehicleInspections = {
  // Criar vistoria
  async createInspection(data: {
    listingId: string;
    inspectorId: string;
    inspectionDate: string;
    overallRating: number;
    mechanicalRating: number;
    bodyworkRating: number;
    interiorRating: number;
    documentationRating: number;
    inspectorNotes?: string;
    photos?: string[];
    isApproved: boolean;
  }): Promise<VehicleInspection> {
    try {
      const { data: inspection, error } = await supabase
        .from("vehicle_inspections")
        .insert({
          listing_id: data.listingId,
          inspector_id: data.inspectorId,
          inspection_date: data.inspectionDate,
          overall_rating: data.overallRating,
          mechanical_rating: data.mechanicalRating,
          bodywork_rating: data.bodyworkRating,
          interior_rating: data.interiorRating,
          documentation_rating: data.documentationRating,
          inspector_notes: data.inspectorNotes,
          photos: data.photos,
          is_approved: data.isApproved
        })
        .select()
        .single();

      if (error) throw error;
      return inspection;
    } catch (error) {
      console.error("Error creating inspection:", error);
      throw error;
    }
  },

  // Buscar vistorias de um anúncio
  async getListingInspections(listingId: string): Promise<VehicleInspection[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_inspections")
        .select("*")
        .eq("listing_id", listingId)
        .order("inspection_date", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching inspections:", error);
      throw error;
    }
  }
};

// ==========================================
// HISTÓRICO DO VEÍCULO
// ==========================================

export const vehicleHistoryService = {
  // Adicionar evento ao histórico
  async addHistoryEvent(data: {
    listingId: string;
    eventType: "purchase" | "sale" | "accident" | "maintenance" | "repair" | "modification" | "inspection";
    eventDate: string;
    description: string;
    cost?: number;
    mileageAtEvent?: number;
    documents?: string[];
  }): Promise<VehicleHistory> {
    try {
      const { data: event, error } = await supabase
        .from("vehicle_history")
        .insert({
          listing_id: data.listingId,
          event_type: data.eventType,
          event_date: data.eventDate,
          description: data.description,
          cost: data.cost,
          mileage_at_event: data.mileageAtEvent,
          documents: data.documents
        })
        .select()
        .single();

      if (error) throw error;
      return event;
    } catch (error) {
      console.error("Error adding history event:", error);
      throw error;
    }
  },

  // Buscar histórico de um veículo
  async getVehicleHistory(listingId: string): Promise<VehicleHistory[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_history")
        .select("*")
        .eq("listing_id", listingId)
        .order("event_date", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching vehicle history:", error);
      throw error;
    }
  }
};

// ==========================================
// AGENDAMENTO DE TEST DRIVE
// ==========================================

export const testDriveService = {
  // Agendar test drive
  async scheduleTestDrive(data: {
    listingId: string;
    customerId: string;
    scheduledDatetime: string;
    notes?: string;
  }): Promise<VehicleTestDrive> {
    try {
      const { data: testDrive, error } = await supabase
        .from("vehicle_test_drives")
        .insert({
          listing_id: data.listingId,
          customer_id: data.customerId,
          scheduled_datetime: data.scheduledDatetime,
          notes: data.notes,
          status: "pending"
        })
        .select()
        .single();

      if (error) throw error;
      return testDrive;
    } catch (error) {
      console.error("Error scheduling test drive:", error);
      throw error;
    }
  },

  // Buscar test drives do cliente
  async getCustomerTestDrives(customerId: string): Promise<VehicleTestDrive[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_test_drives")
        .select(`
          *,
          vehicle_listings!inner(
            id,
            images,
            vehicle_brands!inner(name),
            vehicle_models!inner(name)
          )
        `)
        .eq("customer_id", customerId)
        .order("scheduled_datetime", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching customer test drives:", error);
      throw error;
    }
  },

  // Buscar test drives de um anúncio
  async getListingTestDrives(listingId: string): Promise<VehicleTestDrive[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_test_drives")
        .select("*")
        .eq("listing_id", listingId)
        .order("scheduled_datetime", { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching listing test drives:", error);
      throw error;
    }
  },

  // Atualizar status do test drive
  async updateTestDriveStatus(
    testDriveId: string,
    status: "confirmed" | "completed" | "cancelled",
    ownerNotes?: string
  ): Promise<VehicleTestDrive> {
    try {
      const { data, error } = await supabase
        .from("vehicle_test_drives")
        .update({ status, owner_notes: ownerNotes })
        .eq("id", testDriveId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error updating test drive status:", error);
      throw error;
    }
  }
};

// ==========================================
// OFERTAS E NEGOCIAÇÃO
// ==========================================

export const vehicleOffers = {
  // Fazer oferta
  async createOffer(data: {
    listingId: string;
    buyerId: string;
    offerAmount: number;
    message?: string;
    financingNeeded?: boolean;
    tradeInVehicle?: boolean;
  }): Promise<VehicleOffer> {
    try {
      const { data: offer, error } = await supabase
        .from("vehicle_offers")
        .insert({
          listing_id: data.listingId,
          buyer_id: data.buyerId,
          offer_amount: data.offerAmount,
          message: data.message,
          financing_needed: data.financingNeeded,
          trade_in_vehicle: data.tradeInVehicle,
          status: "pending"
        })
        .select()
        .single();

      if (error) throw error;
      return offer;
    } catch (error) {
      console.error("Error creating offer:", error);
      throw error;
    }
  },

  // Buscar ofertas de um anúncio
  async getListingOffers(listingId: string): Promise<VehicleOffer[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_offers")
        .select("*")
        .eq("listing_id", listingId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching listing offers:", error);
      throw error;
    }
  },

  // Buscar ofertas do comprador
  async getBuyerOffers(buyerId: string): Promise<VehicleOffer[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_offers")
        .select(`
          *,
          vehicle_listings!inner(
            id,
            sale_price,
            images,
            vehicle_brands!inner(name),
            vehicle_models!inner(name)
          )
        `)
        .eq("buyer_id", buyerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching buyer offers:", error);
      throw error;
    }
  },

  // Atualizar status da oferta
  async updateOfferStatus(
    offerId: string,
    status: "accepted" | "rejected" | "countered",
    counterOfferAmount?: number,
    sellerMessage?: string
  ): Promise<VehicleOffer> {
    try {
      const updateData: any = { status, seller_message: sellerMessage };
      if (counterOfferAmount) {
        updateData.counter_offer_amount = counterOfferAmount;
      }

      const { data, error } = await supabase
        .from("vehicle_offers")
        .update(updateData)
        .eq("id", offerId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error updating offer status:", error);
      throw error;
    }
  }
};

// ==========================================
// FAVORITOS
// ==========================================

export const vehicleFavorites = {
  // Adicionar aos favoritos
  async addToFavorites(listingId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from("vehicle_favorites")
        .insert({ listing_id: listingId, user_id: userId });

      if (error) throw error;
    } catch (error) {
      console.error("Error adding to favorites:", error);
      throw error;
    }
  },

  // Remover dos favoritos
  async removeFromFavorites(listingId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from("vehicle_favorites")
        .delete()
        .eq("listing_id", listingId)
        .eq("user_id", userId);

      if (error) throw error;
    } catch (error) {
      console.error("Error removing from favorites:", error);
      throw error;
    }
  },

  // Verificar se está nos favoritos
  async isFavorite(listingId: string, userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from("vehicle_favorites")
        .select("id")
        .eq("listing_id", listingId)
        .eq("user_id", userId)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return !!data;
    } catch (error) {
      console.error("Error checking favorite:", error);
      return false;
    }
  },

  // Buscar favoritos do usuário
  async getUserFavorites(userId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_favorites")
        .select(`
          *,
          vehicle_listings!inner(
            *,
            vehicle_brands!inner(name, slug, logo_url),
            vehicle_models!inner(name, slug)
          )
        `)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching user favorites:", error);
      throw error;
    }
  }
};

// ==========================================
// ALUGUÉIS
// ==========================================

export const vehicleRentals = {
  // Criar aluguel
  async createRental(data: {
    listingId: string;
    renterId: string;
    startDate: string;
    endDate: string;
    dailyRate: number;
    totalAmount: number;
    pickupLocation: string;
    returnLocation: string;
    includesInsurance: boolean;
    insuranceAmount?: number;
  }): Promise<VehicleRental> {
    try {
      const { data: rental, error } = await supabase
        .from("vehicle_rentals")
        .insert({
          listing_id: data.listingId,
          renter_id: data.renterId,
          start_date: data.startDate,
          end_date: data.endDate,
          daily_rate: data.dailyRate,
          total_amount: data.totalAmount,
          pickup_location: data.pickupLocation,
          return_location: data.returnLocation,
          includes_insurance: data.includesInsurance,
          insurance_amount: data.insuranceAmount,
          status: "pending"
        })
        .select()
        .single();

      if (error) throw error;
      return rental;
    } catch (error) {
      console.error("Error creating rental:", error);
      throw error;
    }
  },

  // Buscar aluguéis do locatário
  async getRenterRentals(renterId: string): Promise<VehicleRental[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_rentals")
        .select(`
          *,
          vehicle_listings!inner(
            id,
            images,
            license_plate,
            vehicle_brands!inner(name),
            vehicle_models!inner(name)
          )
        `)
        .eq("renter_id", renterId)
        .order("start_date", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching renter rentals:", error);
      throw error;
    }
  },

  // Buscar aluguéis de um anúncio
  async getListingRentals(listingId: string): Promise<VehicleRental[]> {
    try {
      const { data, error } = await supabase
        .from("vehicle_rentals")
        .select("*")
        .eq("listing_id", listingId)
        .order("start_date", { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching listing rentals:", error);
      throw error;
    }
  },

  // Atualizar status do aluguel
  async updateRentalStatus(
    rentalId: string,
    status: "confirmed" | "active" | "completed" | "cancelled",
    startMileage?: number,
    endMileage?: number
  ): Promise<VehicleRental> {
    try {
      const updateData: any = { status };
      if (startMileage) updateData.start_mileage = startMileage;
      if (endMileage) updateData.end_mileage = endMileage;

      const { data, error } = await supabase
        .from("vehicle_rentals")
        .update(updateData)
        .eq("id", rentalId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error updating rental status:", error);
      throw error;
    }
  }
};