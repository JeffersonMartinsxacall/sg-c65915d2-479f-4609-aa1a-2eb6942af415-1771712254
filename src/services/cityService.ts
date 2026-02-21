import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type City = Database["public"]["Tables"]["cities"]["Row"];

export const cityService = {
  async getCities(): Promise<City[]> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error fetching cities:", error);
      return [];
    }

    return data || [];
  },

  async getDefaultCity(): Promise<City | null> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("is_active", true)
      .limit(1)
      .single();

    if (error) return null;
    return data;
  },
  
  async getCityByName(name: string): Promise<City | null> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .ilike("name", `%${name}%`)
      .limit(1)
      .maybeSingle();
      
    if (error) return null;
    return data;
  },

  // Alias para compatibilidade
  async getAllCities(): Promise<City[]> {
    return this.getCities();
  },

  async getCityById(id: string): Promise<City | null> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("id", id)
      .single();

    if (error) return null;
    return data;
  }
};