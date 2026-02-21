import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type City = Database["public"]["Tables"]["cities"]["Row"];
type CityInsert = Database["public"]["Tables"]["cities"]["Insert"];
type CityUpdate = Database["public"]["Tables"]["cities"]["Update"];

export const cityService = {
  async getAllCities() {
    const { data, error } = await supabase
      .from("cities")
      .select("*, profiles!cities_city_manager_id_fkey(full_name, email, phone)")
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error fetching cities:", error);
      return [];
    }

    return data || [];
  },

  async getCityById(cityId: string): Promise<City | null> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("id", cityId)
      .single();

    if (error) {
      console.error("Error fetching city:", error);
      return null;
    }

    return data;
  },

  async createCity(city: CityInsert): Promise<City | null> {
    const { data, error } = await supabase
      .from("cities")
      .insert(city)
      .select()
      .single();

    if (error) {
      console.error("Error creating city:", error);
      return null;
    }

    return data;
  },

  async updateCity(cityId: string, updates: CityUpdate): Promise<boolean> {
    const { error } = await supabase
      .from("cities")
      .update(updates)
      .eq("id", cityId);

    if (error) {
      console.error("Error updating city:", error);
      return false;
    }

    return true;
  },

  async assignCityManager(cityId: string, managerId: string): Promise<boolean> {
    const { error } = await supabase
      .from("cities")
      .update({ city_manager_id: managerId })
      .eq("id", cityId);

    if (error) {
      console.error("Error assigning city manager:", error);
      return false;
    }

    return true;
  }
};