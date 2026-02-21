import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// Usar any para evitar erros de tipagem profunda enquanto tipos propagam
type FreightRequest = any; 

export const freightService = {
  // ===== CATEGORIAS E PREÇOS =====
  
  async getFreightVehicleTypes() {
    const types = [
      {
        type: "motorcycle" as const,
        name: "Moto",
        icon: "🛵",
        maxWeight: 50,
        maxVolume: 0.5,
        description: "Pacotes pequenos, documentos, encomendas leves",
        pricePerKm: 2.5,
        minFare: 8.0
      },
      {
        type: "car" as const,
        name: "Carro",
        icon: "🚗",
        maxWeight: 200,
        maxVolume: 2,
        description: "Malas, caixas, compras de supermercado",
        pricePerKm: 4.0,
        minFare: 15.0
      },
      {
        type: "van" as const,
        name: "Van",
        icon: "🚐",
        maxWeight: 1000,
        maxVolume: 10,
        description: "Mudanças pequenas, móveis desmontados, múltiplas caixas",
        pricePerKm: 7.0,
        minFare: 50.0,
        helpersIncluded: 1
      },
      {
        type: "small_truck" as const,
        name: "Caminhão Baú",
        icon: "🚛",
        maxWeight: 5000,
        maxVolume: 30,
        description: "Mudanças médias/grandes, móveis montados, eletrodomésticos",
        pricePerKm: 12.0,
        minFare: 150.0,
        helpersIncluded: 2
      },
      {
        type: "truck_with_crane" as const,
        name: "Caminhão com Munck",
        icon: "🏗️",
        maxWeight: 10000,
        maxVolume: 50,
        description: "Itens muito pesados, máquinas, necessita guincho",
        pricePerKm: 20.0,
        minFare: 300.0,
        helpersIncluded: 3
      }
    ];
    
    return types;
  },

  async calculateFreightPrice(params: {
    vehicleType: string;
    distanceKm: number;
    volumeM3?: number;
    weightKg?: number;
    helpers?: number;
    needsDisassembly?: boolean;
    needsAssembly?: boolean;
  }) {
    const { data, error } = await (supabase as any).rpc("calculate_freight_price", {
      vehicle_type_param: params.vehicleType,
      distance_km_param: params.distanceKm,
      volume_m3_param: params.volumeM3 || 0,
      weight_kg_param: params.weightKg || 0,
      helpers_param: params.helpers || 0,
      needs_disassembly_param: params.needsDisassembly || false,
      needs_assembly_param: params.needsAssembly || false
    });

    if (error) {
      console.error("Error calculating freight price:", error);
      return 0;
    }

    return data as number;
  },

  // ===== GESTÃO DE FRETES =====

  async createFreightRequest(request: {
    pickupAddress: string;
    pickupLat: number;
    pickupLng: number;
    deliveryAddress: string;
    deliveryLat: number;
    deliveryLng: number;
    vehicleType: string;
    freightType: string;
    totalWeight?: number;
    totalVolume?: number;
    pickupFloor?: number;
    deliveryFloor?: number;
    hasElevatorPickup?: boolean;
    hasElevatorDelivery?: boolean;
    needsDisassembly?: boolean;
    needsAssembly?: boolean;
    helpersCount?: number; // Corrigido de helpers para helpersCount
    specialInstructions?: string;
    requestNumber: string; // Campo obrigatório
    items: Array<{
      name: string;
      quantity: number;
      weight?: number;
      volume?: number;
      isFragile?: boolean;
      description?: string;
    }>;
  }) {
    try {
      // 1. Buscar usuário atual
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      // 2. Buscar cidade padrão
      const { data: city } = await supabase
        .from("cities")
        .select("id")
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();

      if (!city) throw new Error("No active city found");

      // 3. Calcular distância (simplificado)
      const distance = this.calculateDistance(
        request.pickupLat,
        request.pickupLng,
        request.deliveryLat,
        request.deliveryLng
      );

      // 4. Calcular preço
      const estimatedPrice = await this.calculateFreightPrice({
        vehicleType: request.vehicleType,
        distanceKm: distance,
        volumeM3: request.totalVolume,
        weightKg: request.totalWeight,
        helpers: request.helpersCount,
        needsDisassembly: request.needsDisassembly,
        needsAssembly: request.needsAssembly
      });

      // 5. Criar freight request
      // Usando (supabase as any) para evitar erros de tipagem com tabelas novas
      const { data: freight, error: freightError } = await (supabase as any)
        .from("freight_requests")
        .insert({
          customer_id: user.id,
          city_id: city.id,
          pickup_address: request.pickupAddress,
          pickup_lat: request.pickupLat,
          pickup_lng: request.pickupLng,
          delivery_address: request.deliveryAddress,
          delivery_lat: request.deliveryLat,
          delivery_lng: request.deliveryLng,
          vehicle_type: request.vehicleType,
          freight_type: request.freightType,
          total_weight: request.totalWeight,
          total_volume: request.totalVolume,
          pickup_floor: request.pickupFloor,
          delivery_floor: request.deliveryFloor,
          has_elevator_pickup: request.hasElevatorPickup,
          has_elevator_delivery: request.hasElevatorDelivery,
          needs_disassembly: request.needsDisassembly,
          needs_assembly: request.needsAssembly,
          helpers_count: request.helpersCount || 0, // Mapeando para helpers_count do banco
          special_instructions: request.specialInstructions,
          estimated_distance: distance,
          estimated_price: estimatedPrice,
          status: "requested" // Valor correto do ENUM
        })
        .select()
        .single();

      if (freightError) throw freightError;

      // 6. Criar itens do frete
      if (request.items && request.items.length > 0) {
        const items = request.items.map(item => ({
          freight_id: freight.id,
          item_name: item.name,
          quantity: item.quantity,
          weight_kg: item.weight,
          volume_m3: item.volume,
          is_fragile: item.isFragile || false,
          description: item.description
        }));

        const { error: itemsError } = await (supabase as any)
          .from("freight_items")
          .insert(items);

        if (itemsError) console.error("Error creating freight items:", itemsError);
      }

      // 7. Criar transação
      await supabase.from("transactions").insert({
        user_id: user.id,
        amount: estimatedPrice,
        status: "pending",
        description: `Frete - ${request.freightType}`,
        payment_method: "cash",
        freight_id: freight.id
      } as any); // Cast para aceitar freight_id

      return freight;
    } catch (error) {
      console.error("Error creating freight request:", error);
      throw error;
    }
  },

  async getFreightRequest(freightId: string) {
    const { data, error } = await (supabase as any)
      .from("freight_requests")
      .select(`
        *,
        customer:profiles!freight_requests_customer_id_fkey(id, full_name, phone),
        driver:profiles!freight_requests_driver_id_fkey(id, full_name, phone, rating),
        items:freight_items(*)
      `)
      .eq("id", freightId)
      .single();

    if (error) {
      console.error("Error fetching freight request:", error);
      return null;
    }

    return data;
  },

  async getCustomerFreights(customerId: string) {
    const { data, error } = await (supabase as any)
      .from("freight_requests")
      .select(`
        *,
        driver:profiles!freight_requests_driver_id_fkey(id, full_name, rating),
        items:freight_items(*)
      `)
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching customer freights:", error);
      return [];
    }

    return data;
  },

  async getAvailableFreights(vehicleType?: string) {
    let query = (supabase as any)
      .from("freight_requests")
      .select(`
        *,
        customer:profiles!freight_requests_customer_id_fkey(id, full_name, phone),
        items:freight_items(*)
      `)
      .eq("status", "requested")
      .is("driver_id", null);

    if (vehicleType) {
      query = query.eq("vehicle_type", vehicleType);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching available freights:", error);
      return [];
    }

    return data;
  },

  async getDriverFreights(driverId: string) {
    const { data, error } = await (supabase as any)
      .from("freight_requests")
      .select(`
        *,
        customer:profiles!freight_requests_customer_id_fkey(id, full_name, phone),
        items:freight_items(*)
      `)
      .eq("driver_id", driverId)
      .in("status", ["accepted", "in_progress"])
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching driver freights:", error);
      return [];
    }

    return data;
  },

  async acceptFreight(freightId: string, driverId: string) {
    const { data, error } = await (supabase as any)
      .from("freight_requests")
      .update({
        driver_id: driverId,
        status: "accepted",
        accepted_at: new Date().toISOString()
      })
      .eq("id", freightId)
      .eq("status", "requested")
      .select()
      .single();

    if (error) {
      console.error("Error accepting freight:", error);
      return null;
    }

    return data;
  },

  async updateFreightStatus(freightId: string, status: string) {
    const updates: any = { status };

    if (status === "in_progress") {
      updates.started_at = new Date().toISOString();
    } else if (status === "completed") {
      updates.completed_at = new Date().toISOString();
      
      // Processar pagamento ao completar
      const { data: freight } = await (supabase as any)
        .from("freight_requests")
        .select("customer_id, final_price, estimated_price")
        .eq("id", freightId)
        .single();

      if (freight) {
        // const amount = freight.final_price || freight.estimated_price;
        
        await supabase
          .from("transactions")
          .update({ status: "completed" } as any)
          .eq("freight_id", freightId);
      }
    }

    const { data, error } = await (supabase as any)
      .from("freight_requests")
      .update(updates)
      .eq("id", freightId)
      .select()
      .single();

    if (error) {
      console.error("Error updating freight status:", error);
      return null;
    }

    return data;
  },

  async cancelFreight(freightId: string) {
    const { error } = await (supabase as any)
      .from("freight_requests")
      .update({ status: "cancelled" })
      .eq("id", freightId);

    if (error) {
      console.error("Error cancelling freight:", error);
      return false;
    }

    return true;
  },

  // ===== UTILITÁRIOS =====

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  },

  deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
};