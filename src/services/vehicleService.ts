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
      const vehicleType = 1; // Default to car for now, logical improvement would be to fetch from brand
      
      // Consultar preço
      // Nota: Esta API é um exemplo. Em produção, use uma API oficial ou paga com cache.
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
  async getBrands(type?: "car" | "motorcycle" | "truck"): Promise<VehicleBrand[]> {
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
    color?: string;
    fuelType?: string;
    transmission?: string;
    doors?: number;
    description?: string;
    features?: string[];
    images?: string[];
    city?: string;
    state?: string;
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
          vehicle_brands!inner(name, slug, logo_url),
          vehicle_models!inner(name, slug),
          vehicle_versions(name, engine, horsepower),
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
  }
};

// ==========================================
// HISTÓRICO DO VEÍCULO
// ==========================================

export const vehicleHistoryService = {
  // Adicionar evento ao histórico
  async addHistoryEvent(data: {
    listingId: string;
    eventType: string;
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
  }
};

// ==========================================
// AGENDAMENTO DE TEST DRIVE
// ==========================================

export const testDriveService = {
  // Agendar test drive
  async scheduleTestDrive(data: {
    vehicleId: string; // Changed from listingId to match schema
    userId: string; // Changed from customerId to match schema
    scheduledDatetime: string;
    notes?: string;
  }): Promise<VehicleTestDrive> {
    try {
      const { data: testDrive, error } = await supabase
        .from("vehicle_test_drives")
        .insert({
          vehicle_id: data.vehicleId, // Changed from listingId
          user_id: data.userId, // Changed from customerId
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
  }
};

// ==========================================
// OFERTAS E NEGOCIAÇÃO
// ==========================================

export const vehicleOffers = {
  // Fazer oferta
  async createOffer(data: {
    vehicleId: string; // Changed from listingId
    buyerId: string;
    offerAmount: number; // Changed from offeredPrice
    message?: string;
  }): Promise<VehicleOffer> {
    try {
      const { data: offer, error } = await supabase
        .from("vehicle_offers")
        .insert({
          vehicle_id: data.vehicleId, // Changed from listingId
          buyer_id: data.buyerId,
          offered_price: data.offerAmount, // Changed from offerAmount
          message: data.message,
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
  }
};

// ==========================================
// ALUGUÉIS
// ==========================================

export const vehicleRentals = {
  // Criar aluguel
  async createRental(data: {
    vehicleId: string; // Changed from listingId
    renterId: string;
    startDate: string;
    endDate: string;
    dailyRate: number;
    totalAmount: number;
    pickupLocation?: string;
    returnLocation?: string;
  }): Promise<VehicleRental> {
    try {
      // Calculate total days
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

      const { data: rental, error } = await supabase
        .from("vehicle_rentals")
        .insert({
          vehicle_id: data.vehicleId, // Changed from listingId
          renter_id: data.renterId,
          start_date: data.startDate,
          end_date: data.endDate,
          daily_rate: data.dailyRate,
          total_days: totalDays,
          subtotal: data.dailyRate * totalDays,
          total_amount: data.totalAmount,
          pickup_location: data.pickupLocation,
          return_location: data.returnLocation,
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
  }
};

// ==========================================
// EXPORTAÇÃO UNIFICADA
// ==========================================

export const vehicleService = {
  fipe: fipeService,
  brands: {
    getAll: vehicleData.getBrands,
    getModels: vehicleData.getModels,
    getVersions: vehicleData.getVersions
  },
  listings: {
    create: vehicleListings.createListing,
    search: vehicleListings.searchListings,
    get: vehicleListings.getListing,
    getUserListings: vehicleListings.getUserListings
  },
  inspections: vehicleInspections,
  history: vehicleHistoryService,
  testDrive: testDriveService,
  offers: vehicleOffers,
  rentals: vehicleRentals
};