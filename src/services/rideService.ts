import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Ride = Database["public"]["Tables"]["rides"]["Row"];
type RideInsert = Database["public"]["Tables"]["rides"]["Insert"];
type VehicleCategory = Database["public"]["Tables"]["ride_vehicle_categories"]["Row"];
type SpecialRequirement = Database["public"]["Tables"]["special_requirements"]["Insert"];

export const rideService = {
  // ===== CATEGORIAS DE VEÍCULOS =====
  
  async getVehicleCategories() {
    const { data, error } = await supabase
      .from("ride_vehicle_categories")
      .select("*")
      .eq("is_active", true)
      .order("price_per_km", { ascending: true });

    if (error) {
      console.error("Error fetching vehicle categories:", error);
      return [];
    }

    return data;
  },

  async getVehicleCategory(categoryId: string) {
    const { data, error } = await supabase
      .from("ride_vehicle_categories")
      .select("*")
      .eq("id", categoryId)
      .single();

    if (error) {
      console.error("Error fetching vehicle category:", error);
      return null;
    }

    return data;
  },

  // ===== NECESSIDADES ESPECIAIS =====

  async getSpecialRequirementTypes() {
    return [
      {
        type: "pet_transport" as const,
        name: "Transporte de Pet",
        icon: "🐾",
        description: "Veículo preparado para transporte seguro de animais",
        fields: [
          { name: "petType", label: "Tipo de Pet", type: "select", options: ["Cão", "Gato", "Pássaro", "Outro"] },
          { name: "petSize", label: "Porte", type: "select", options: ["Pequeno", "Médio", "Grande"] },
          { name: "temperament", label: "Temperamento", type: "select", options: ["Calmo", "Agitado", "Agressivo"] },
          { name: "hasCarrier", label: "Tem caixa de transporte?", type: "boolean" },
          { name: "specialNeeds", label: "Necessidades especiais", type: "text", optional: true }
        ],
        additionalFee: 10.0
      },
      {
        type: "elderly_assistance" as const,
        name: "Assistência a Idoso",
        icon: "👴",
        description: "Motorista treinado, tempo extra para embarque",
        fields: [
          { name: "needsWalker", label: "Usa andador?", type: "boolean" },
          { name: "needsWheelchair", label: "Usa cadeira de rodas?", type: "boolean" },
          { name: "hasCompanion", label: "Vai com acompanhante?", type: "boolean" },
          { name: "specialNeeds", label: "Outras necessidades", type: "text", optional: true }
        ],
        additionalFee: 0 // Sem taxa adicional (inclusão)
      },
      {
        type: "child_transport" as const,
        name: "Transporte de Criança",
        icon: "👶",
        description: "Cadeirinha apropriada, motorista certificado",
        fields: [
          { name: "childAge", label: "Idade da criança", type: "number" },
          { name: "childWeight", label: "Peso (kg)", type: "number" },
          { name: "hasCarSeat", label: "Tem cadeirinha própria?", type: "boolean" },
          { name: "parentPhone", label: "Telefone do responsável", type: "tel" },
          { name: "authorization", label: "Autorização dos pais", type: "file", optional: true }
        ],
        additionalFee: 5.0
      },
      {
        type: "wheelchair_accessible" as const,
        name: "Acessível para PCD",
        icon: "♿",
        description: "Veículo adaptado com rampa",
        fields: [
          { name: "disabilityType", label: "Tipo de deficiência", type: "select", options: ["Cadeira de Rodas", "Mobilidade Reduzida", "Visual", "Auditiva", "Outra"] },
          { name: "needsAssistance", label: "Precisa assistência para embarque?", type: "boolean" },
          { name: "hasWheelchair", label: "Usa cadeira de rodas?", type: "boolean" },
          { name: "specialNeeds", label: "Necessidades especiais", type: "text", optional: true }
        ],
        additionalFee: 0 // Sem taxa adicional (inclusão)
      },
      {
        type: "vip_service" as const,
        name: "Serviço VIP",
        icon: "🎭",
        description: "Máxima discrição e privacidade",
        fields: [
          { name: "needsPrivacy", label: "Necessita privacidade total?", type: "boolean" },
          { name: "alternateRoutes", label: "Usar rotas alternativas?", type: "boolean" },
          { name: "discretePickup", label: "Entrada/saída discreta?", type: "boolean" },
          { name: "specialInstructions", label: "Instruções especiais", type: "text", optional: true }
        ],
        additionalFee: 50.0
      },
      {
        type: "pregnant_woman" as const,
        name: "Gestante",
        icon: "🤰",
        description: "Direção suave, prioridade no aceite",
        fields: [
          { name: "gestationWeeks", label: "Semanas de gestação", type: "number", optional: true },
          { name: "needsExtraStops", label: "Pode precisar paradas?", type: "boolean" },
          { name: "emergencyContact", label: "Contato de emergência", type: "tel" },
          { name: "specialNeeds", label: "Necessidades especiais", type: "text", optional: true }
        ],
        additionalFee: 0 // Sem taxa adicional
      }
    ];
  },

  // ===== CÁLCULO DE PREÇOS =====
  
  async calculatePrice(categoryId: string, distanceKm: number) {
    const { data, error } = await (supabase as any).rpc("calculate_ride_price", {
      category_id_param: categoryId,
      distance_km_param: distanceKm,
      duration_minutes_param: Math.ceil(distanceKm * 5),
      surge_multiplier_param: 1.0
    });

    if (error) {
      console.error("Error calculating price:", error);
      return 0;
    }

    return data as number;
  },

  // ===== GESTÃO DE CORRIDAS =====

  async createRide(ride: {
    pickupAddress: string;
    pickupLat: number;
    pickupLng: number;
    dropoffAddress: string;
    dropoffLat: number;
    dropoffLng: number;
    categoryId: string;
    vehicleType: "car" | "motorcycle" | "bicycle" | "scooter";
    estimatedDistance: number;
    estimatedPrice: number;
    specialRequirements?: SpecialRequirement;
  }) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data: city } = await supabase
        .from("cities")
        .select("id")
        .eq("is_active", true)
        .limit(1)
        .single();

      if (!city) throw new Error("No active city found");

      const { data: rideData, error: rideError } = await supabase
        .from("rides")
        .insert({
          customer_id: user.id,
          city_id: city.id,
          pickup_address: ride.pickupAddress,
          pickup_lat: ride.pickupLat,
          pickup_lng: ride.pickupLng,
          dropoff_address: ride.dropoffAddress,
          dropoff_lat: ride.dropoffLat,
          dropoff_lng: ride.dropoffLng,
          ride_category_id: ride.categoryId,
          vehicle_type: ride.vehicleType,
          estimated_distance: ride.estimatedDistance,
          estimated_price: ride.estimatedPrice,
          status: "requested"
        })
        .select()
        .single();

      if (rideError) throw rideError;

      // Criar necessidades especiais se fornecidas
      if (ride.specialRequirements) {
        await supabase.from("special_requirements").insert({
          ...ride.specialRequirements,
          ride_id: rideData.id
        });
      }

      // Criar transação
      await supabase.from("transactions").insert({
        user_id: user.id,
        amount: ride.estimatedPrice,
        status: "pending",
        description: "Corrida",
        payment_method: "cash",
        ride_id: rideData.id
      });

      return rideData;
    } catch (error) {
      console.error("Error creating ride:", error);
      throw error;
    }
  },

  async getRide(rideId: string) {
    const { data, error } = await supabase
      .from("rides")
      .select(`
        *,
        customer:profiles!rides_customer_id_fkey(id, full_name, phone),
        driver:profiles!rides_driver_id_fkey(id, full_name, phone, rating),
        category:ride_vehicle_categories(name, display_name),
        special_requirements:special_requirements(*)
      `)
      .eq("id", rideId)
      .single();

    if (error) {
      console.error("Error fetching ride:", error);
      return null;
    }

    return data;
  },

  async getUserRides(userId: string) {
    const { data, error } = await supabase
      .from("rides")
      .select(`
        *,
        driver:profiles!rides_driver_id_fkey(id, full_name, rating),
        category:ride_vehicle_categories(name, display_name)
      `)
      .eq("customer_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user rides:", error);
      return [];
    }

    return data;
  },

  async getAvailableRides(vehicleType?: "car" | "motorcycle" | "bicycle" | "scooter") {
    let query = supabase
      .from("rides")
      .select(`
        *,
        customer:profiles!rides_customer_id_fkey(id, full_name, phone),
        category:ride_vehicle_categories(name, display_name),
        special_requirements:special_requirements(*)
      `)
      .eq("status", "requested")
      .is("driver_id", null);

    if (vehicleType) {
      query = query.eq("vehicle_type", vehicleType);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching available rides:", error);
      return [];
    }

    return data;
  },

  async getDriverRides(driverId: string) {
    const { data, error } = await supabase
      .from("rides")
      .select(`
        *,
        customer:profiles!rides_customer_id_fkey(id, full_name, phone),
        category:ride_vehicle_categories(name, display_name),
        special_requirements:special_requirements(*)
      `)
      .eq("driver_id", driverId)
      .in("status", ["accepted", "in_progress"])
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching driver rides:", error);
      return [];
    }

    return data;
  },

  async acceptRide(rideId: string, driverId: string) {
    const { data, error } = await supabase
      .from("rides")
      .update({
        driver_id: driverId,
        status: "accepted",
        accepted_at: new Date().toISOString()
      })
      .eq("id", rideId)
      .eq("status", "requested")
      .select()
      .single();

    if (error) {
      console.error("Error accepting ride:", error);
      return null;
    }

    return data;
  },

  async updateRideStatus(rideId: string, status: string) {
    const updates: any = { status };

    if (status === "in_progress") {
      updates.started_at = new Date().toISOString();
    } else if (status === "completed") {
      updates.completed_at = new Date().toISOString();
      
      const { data: ride } = await supabase
        .from("rides")
        .select("customer_id, final_price, estimated_price")
        .eq("id", rideId)
        .single();

      if (ride) {
        const amount = ride.final_price || ride.estimated_price;
        
        await supabase
          .from("transactions")
          .update({ status: "completed" })
          .eq("ride_id", rideId);
      }
    }

    const { data, error } = await supabase
      .from("rides")
      .update(updates)
      .eq("id", rideId)
      .select()
      .single();

    if (error) {
      console.error("Error updating ride status:", error);
      return null;
    }

    return data;
  },

  async startRide(rideId: string) {
    return this.updateRideStatus(rideId, "in_progress");
  },

  async completeRide(rideId: string) {
    const result = await this.updateRideStatus(rideId, "completed");
    
    if (result) {
      await supabase
        .from("transactions")
        .update({ status: "completed" })
        .eq("ride_id", rideId);
    }

    return true;
  },

  async cancelRide(rideId: string) {
    const { error } = await supabase
      .from("rides")
      .update({ status: "cancelled" })
      .eq("id", rideId);

    if (error) {
      console.error("Error cancelling ride:", error);
      return false;
    }

    return true;
  }
};