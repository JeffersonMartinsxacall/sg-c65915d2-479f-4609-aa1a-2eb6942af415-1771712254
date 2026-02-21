import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type OrderInsert = Database["public"]["Tables"]["orders"]["Insert"];
type OrderUpdate = Database["public"]["Tables"]["orders"]["Update"];
type OrderStatus = Database["public"]["Enums"]["order_status"];

export const orderService = {
  async createOrder(order: OrderInsert): Promise<Order | null> {
    const { data, error } = await supabase
      .from("orders")
      .insert(order)
      .select()
      .single();

    if (error) {
      console.error("Error creating order:", error);
      return null;
    }

    return data;
  },

  async getUserOrders(userId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select("*, cities(name), service_providers:provider_id(full_name, phone)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }) as any;

    if (error) {
      console.error("Error fetching user orders:", error);
      return [];
    }

    return data || [];
  },

  async getProviderOrders(providerId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select("*, cities(name), users:user_id(full_name, phone)")
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false }) as any;

    if (error) {
      console.error("Error fetching provider orders:", error);
      return [];
    }

    return data || [];
  },

  async getCityOrders(cityId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select("*, users:user_id(full_name), service_providers:provider_id(full_name)")
      .eq("city_id", cityId)
      .order("created_at", { ascending: false }) as any;

    if (error) {
      console.error("Error fetching city orders:", error);
      return [];
    }

    return data || [];
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (error) {
      console.error("Error updating order status:", error);
      return false;
    }

    return true;
  },

  async assignProvider(orderId: string, providerId: string): Promise<boolean> {
    const { error } = await supabase
      .from("orders")
      .update({ 
        provider_id: providerId,
        status: "confirmed" as OrderStatus
      })
      .eq("id", orderId);

    if (error) {
      console.error("Error assigning provider:", error);
      return false;
    }

    return true;
  }
};