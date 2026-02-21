import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type OrderInsert = Database["public"]["Tables"]["orders"]["Insert"];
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

    return data as Order;
  },

  async getUserOrders(userId: string): Promise<Order[]> {
    // Casting to any to avoid "Type instantiation is excessively deep" error
    const { data, error } = await (supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }) as any);

    if (error) {
      console.error("Error fetching user orders:", error);
      return [];
    }

    return (data as Order[]) || [];
  },

  async getProviderOrders(providerId: string): Promise<Order[]> {
    // Casting to any to avoid "Type instantiation is excessively deep" error
    const { data, error } = await (supabase
      .from("orders")
      .select("*")
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false }) as any);

    if (error) {
      console.error("Error fetching provider orders:", error);
      return [];
    }

    return (data as Order[]) || [];
  },

  async getCityOrders(cityId: string): Promise<Order[]> {
    // Casting to any to avoid "Type instantiation is excessively deep" error
    const { data, error } = await (supabase
      .from("orders")
      .select("*")
      .eq("city_id", cityId)
      .order("created_at", { ascending: false }) as any);

    if (error) {
      console.error("Error fetching city orders:", error);
      return [];
    }

    return (data as Order[]) || [];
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