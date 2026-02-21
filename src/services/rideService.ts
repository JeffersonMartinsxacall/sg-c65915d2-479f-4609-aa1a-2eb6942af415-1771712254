import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Ride = Database["public"]["Tables"]["rides"]["Row"];
type RideInsert = Database["public"]["Tables"]["rides"]["Insert"];
type RideStatus = Database["public"]["Enums"]["ride_status"];
type VehicleCategory = Database["public"]["Tables"]["ride_vehicle_categories"]["Row"];

export const rideService = {
  // ===== CATEGORIAS DE VEÍCULOS =====
  
  async getVehicleCategories(): Promise<VehicleCategory[]> {
    const { data, error } = await supabase
      .from("ride_vehicle_categories")
      .select("*")
      .eq("is_active", true)
      .order("base_price_per_km", { ascending: true });

    if (error) {
      console.error("Error fetching vehicle categories:", error);
      return [];
    }

    return data || [];
  },

  async getVehicleCategory(categoryId: string): Promise<VehicleCategory | null> {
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

  // ===== CÁLCULO DE PREÇOS =====
  
  async calculatePrice(categoryId: string, distanceKm: number): Promise<number> {
    const { data, error } = await supabase.rpc("calculate_ride_price", {
      category_id_param: categoryId,
      distance_km: distanceKm,
      duration_minutes: Math.ceil(distanceKm * 2), // Estimativa simples: 2 min por km
      surge_multiplier_param: 1.0
    });

    if (error) {
      console.error("Error calculating price:", error);
      return 0;
    }

    return Number(data) || 0;
  },

  // ===== CORRIDAS =====

  async createRide(ride: RideInsert): Promise<Ride | null> {
    const { data, error } = await supabase
      .from("rides")
      .insert(ride)
      .select()
      .single();

    if (error) {
      console.error("Error creating ride:", error);
      return null;
    }

    return data;
  },

  async getRide(rideId: string): Promise<Ride | null> {
    const { data, error } = await supabase
      .from("rides")
      .select("*")
      .eq("id", rideId)
      .single();

    if (error) {
      console.error("Error fetching ride:", error);
      return null;
    }

    return data;
  },

  async getUserRides(userId: string): Promise<Ride[]> {
    const { data, error } = await supabase
      .from("rides")
      .select("*")
      .eq("customer_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user rides:", error);
      return [];
    }

    return data || [];
  },

  async getAvailableRides(cityId?: string, vehicleType?: Database["public"]["Enums"]["vehicle_type"]): Promise<Ride[]> {
    let query = supabase
      .from("rides")
      .select("*")
      .eq("status", "requested");

    if (cityId) {
      query = query.eq("city_id", cityId);
    }

    if (vehicleType) {
      query = query.eq("vehicle_type", vehicleType);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching available rides:", error);
      return [];
    }

    return data || [];
  },

  async getDriverRides(driverId: string): Promise<Ride[]> {
    const { data, error } = await supabase
      .from("rides")
      .select("*")
      .eq("driver_id", driverId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching driver rides:", error);
      return [];
    }

    return data || [];
  },

  async acceptRide(rideId: string, driverId: string): Promise<boolean> {
    const { error } = await supabase
      .from("rides")
      .update({ 
        driver_id: driverId,
        status: "accepted",
        accepted_at: new Date().toISOString()
      })
      .eq("id", rideId);

    if (error) {
      console.error("Error accepting ride:", error);
      return false;
    }

    return true;
  },

  async updateRideStatus(rideId: string, status: RideStatus): Promise<boolean> {
    const updateData: any = { status };
    
    if (status === "completed") {
      updateData.completed_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from("rides")
      .update(updateData)
      .eq("id", rideId);

    if (error) {
      console.error("Error updating ride status:", error);
      return false;
    }

    return true;
  },

  async cancelRide(rideId: string): Promise<boolean> {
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