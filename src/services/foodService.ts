import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"];
type MenuItem = Database["public"]["Tables"]["menu_items"]["Row"];
type MenuCategory = Database["public"]["Tables"]["menu_categories"]["Row"];
type FoodOrder = Database["public"]["Tables"]["food_orders"]["Row"];
type Coupon = Database["public"]["Tables"]["coupons"]["Row"];

export const foodService = {
  // ==================== RESTAURANTS ====================
  
  async getRestaurants(cityId?: string, category?: string) {
    try {
      let query = supabase
        .from("restaurants")
        .select("*")
        .eq("status", "approved")
        .order("rating", { ascending: false });

      if (cityId) {
        query = query.eq("city_id", cityId);
      }

      if (category) {
        query = query.eq("category", category);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching restaurants:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      return [];
    }
  },

  async getRestaurantBySlug(slug: string) {
    try {
      const { data, error } = await supabase
        .from("restaurants")
        .select("*")
        .eq("slug", slug)
        .eq("status", "approved")
        .single();

      if (error) {
        console.error("Error fetching restaurant:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error fetching restaurant:", error);
      return null;
    }
  },

  async searchRestaurants(query: string, cityId?: string) {
    try {
      let dbQuery = supabase
        .from("restaurants")
        .select("*")
        .eq("status", "approved")
        .ilike("name", `%${query}%`);

      if (cityId) {
        dbQuery = dbQuery.eq("city_id", cityId);
      }

      const { data, error } = await dbQuery;

      if (error) {
        console.error("Error searching restaurants:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error searching restaurants:", error);
      return [];
    }
  },

  // ==================== MENU ====================

  async getMenuCategories(restaurantId: string) {
    try {
      const { data, error } = await supabase
        .from("menu_categories")
        .select("*")
        .eq("restaurant_id", restaurantId)
        .eq("is_active", true)
        .order("display_order", { ascending: true });

      if (error) {
        console.error("Error fetching menu categories:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching menu categories:", error);
      return [];
    }
  },

  async getMenuItems(restaurantId: string) {
    try {
      const { data, error } = await supabase
        .from("menu_items")
        .select(`
          *,
          menu_categories (
            id,
            name
          )
        `)
        .eq("restaurant_id", restaurantId)
        .eq("is_available", true)
        .order("name", { ascending: true });

      if (error) {
        console.error("Error fetching menu items:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching menu items:", error);
      return [];
    }
  },

  async getMenuItem(itemId: string) {
    try {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .eq("id", itemId)
        .single();

      if (error) {
        console.error("Error fetching menu item:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error fetching menu item:", error);
      return null;
    }
  },

  // ==================== ORDERS ====================

  async createFoodOrder(orderData: {
    customerId: string;
    restaurantId: string;
    deliveryAddress: string;
    deliveryLatitude?: number;
    deliveryLongitude?: number;
    deliveryInstructions?: string;
    items: any[];
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
    paymentMethod: string;
    couponCode?: string;
  }) {
    try {
      const { data, error } = await supabase
        .from("food_orders")
        .insert({
          order_number: `TEMP-${Date.now()}`, // Placeholder, trigger will overwrite
          customer_id: orderData.customerId,
          restaurant_id: orderData.restaurantId,
          delivery_address: orderData.deliveryAddress,
          delivery_latitude: orderData.deliveryLatitude,
          delivery_longitude: orderData.deliveryLongitude,
          delivery_instructions: orderData.deliveryInstructions,
          items: orderData.items,
          subtotal: orderData.subtotal,
          delivery_fee: orderData.deliveryFee,
          discount: orderData.discount,
          total: orderData.total,
          payment_method: orderData.paymentMethod,
          status: "pending",
          payment_status: "pending",
          estimated_delivery_time: new Date(Date.now() + 45 * 60 * 1000).toISOString(), // 45 min
        })
        .select()
        .single();

      if (error) {
        console.error("Error creating food order:", error);
        return null;
      }

      // Se usou cupom, registrar uso
      if (orderData.couponCode && data) {
        await this.recordCouponUsage(orderData.couponCode, orderData.customerId, data.id, orderData.discount);
      }

      return data;
    } catch (error) {
      console.error("Error creating food order:", error);
      return null;
    }
  },

  async getFoodOrder(orderId: string) {
    try {
      const { data, error } = await supabase
        .from("food_orders")
        .select(`
          *,
          restaurants (*),
          profiles!food_orders_customer_id_fkey (id, full_name, avatar_url, phone),
          delivery_driver:profiles!food_orders_delivery_driver_id_fkey (id, full_name, avatar_url, phone)
        `)
        .eq("id", orderId)
        .single();

      if (error) {
        console.error("Error fetching food order:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error fetching food order:", error);
      return null;
    }
  },

  async getUserFoodOrders(userId: string) {
    try {
      const { data, error } = await supabase
        .from("food_orders")
        .select(`
          *,
          restaurants (id, name, logo_url)
        `)
        .eq("customer_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching user food orders:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching user food orders:", error);
      return [];
    }
  },

  async getRestaurantOrders(restaurantId: string, status?: string) {
    try {
      let query = supabase
        .from("food_orders")
        .select(`
          *,
          profiles!food_orders_customer_id_fkey (id, full_name, avatar_url, phone)
        `)
        .eq("restaurant_id", restaurantId)
        .order("created_at", { ascending: false });

      if (status) {
        query = query.eq("status", status);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching restaurant orders:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching restaurant orders:", error);
      return [];
    }
  },

  async getDeliveryDriverOrders(driverId: string) {
    try {
      const { data, error } = await supabase
        .from("food_orders")
        .select(`
          *,
          restaurants (id, name, logo_url, address),
          profiles!food_orders_customer_id_fkey (id, full_name, avatar_url, phone)
        `)
        .eq("delivery_driver_id", driverId)
        .in("status", ["picked_up", "delivering"])
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching driver orders:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching driver orders:", error);
      return [];
    }
  },

  async getAvailableDeliveries(cityId?: string) {
    try {
      let query = supabase
        .from("food_orders")
        .select(`
          *,
          restaurants (id, name, logo_url, address, city_id)
        `)
        .eq("status", "ready")
        .is("delivery_driver_id", null);

      if (cityId) {
        query = query.eq("restaurants.city_id", cityId);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching available deliveries:", error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error("Error fetching available deliveries:", error);
      return [];
    }
  },

  async updateOrderStatus(
    orderId: string,
    status: string,
    driverId?: string
  ) {
    try {
      const updateData: any = {
        status,
        [`${status}_at`]: new Date().toISOString(),
      };

      if (driverId && status === "picked_up") {
        updateData.delivery_driver_id = driverId;
      }

      const { data, error } = await supabase
        .from("food_orders")
        .update(updateData)
        .eq("id", orderId)
        .select()
        .single();

      if (error) {
        console.error("Error updating order status:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error updating order status:", error);
      return null;
    }
  },

  async rateOrder(orderId: string, rating: number, comment?: string) {
    try {
      const { data, error } = await supabase
        .from("food_orders")
        .update({
          rating,
          review_comment: comment,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", orderId)
        .select()
        .single();

      if (error) {
        console.error("Error rating order:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error rating order:", error);
      return null;
    }
  },

  async cancelOrder(orderId: string) {
    try {
      const { data, error } = await supabase
        .from("food_orders")
        .update({
          status: "cancelled",
          cancelled_at: new Date().toISOString(),
        })
        .eq("id", orderId)
        .select()
        .single();

      if (error) {
        console.error("Error cancelling order:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error cancelling order:", error);
      return null;
    }
  },

  // ==================== COUPONS ====================

  async validateCoupon(code: string, userId: string, restaurantId?: string, orderValue?: number) {
    try {
      const { data: coupon, error } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", code.toUpperCase())
        .eq("is_active", true)
        .single();

      if (error || !coupon) {
        return { valid: false, error: "Cupom inválido ou expirado" };
      }

      // Verificar validade
      const now = new Date();
      const validFrom = new Date(coupon.valid_from);
      const validUntil = coupon.valid_until ? new Date(coupon.valid_until) : null;

      if (now < validFrom) {
        return { valid: false, error: "Cupom ainda não está ativo" };
      }

      if (validUntil && now > validUntil) {
        return { valid: false, error: "Cupom expirado" };
      }

      // Verificar limite de uso geral
      if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
        return { valid: false, error: "Cupom esgotado" };
      }

      // Verificar limite por usuário
      const { data: usageData } = await supabase
        .from("coupon_usage")
        .select("*")
        .eq("coupon_id", coupon.id)
        .eq("user_id", userId);

      if (usageData && coupon.per_user_limit && usageData.length >= coupon.per_user_limit) {
        return { valid: false, error: "Você já usou este cupom o máximo de vezes permitido" };
      }

      // Verificar valor mínimo
      if (orderValue && coupon.min_order_value && orderValue < coupon.min_order_value) {
        return { 
          valid: false, 
          error: `Valor mínimo do pedido: R$ ${coupon.min_order_value.toFixed(2)}` 
        };
      }

      // Verificar restaurante específico
      if (coupon.restaurant_id && restaurantId && coupon.restaurant_id !== restaurantId) {
        return { valid: false, error: "Cupom não válido para este restaurante" };
      }

      // Calcular desconto
      let discountAmount = 0;
      if (orderValue) {
        if (coupon.discount_type === "percentage") {
          discountAmount = (orderValue * coupon.discount_value) / 100;
          if (coupon.max_discount && discountAmount > coupon.max_discount) {
            discountAmount = coupon.max_discount;
          }
        } else {
          discountAmount = coupon.discount_value;
        }
      }

      return { 
        valid: true, 
        coupon, 
        discountAmount: Math.min(discountAmount, orderValue || 0) 
      };
    } catch (error) {
      console.error("Error validating coupon:", error);
      return { valid: false, error: "Erro ao validar cupom" };
    }
  },

  async recordCouponUsage(code: string, userId: string, orderId: string, discountAmount: number) {
    try {
      const { data: coupon } = await supabase
        .from("coupons")
        .select("id")
        .eq("code", code.toUpperCase())
        .single();

      if (!coupon) return false;

      // Registrar uso
      await supabase
        .from("coupon_usage")
        .insert({
          coupon_id: coupon.id,
          user_id: userId,
          order_id: orderId,
          discount_amount: discountAmount,
        });

      // Incrementar contador
      await supabase.rpc("increment_coupon_usage", { coupon_id: coupon.id });

      return true;
    } catch (error) {
      console.error("Error recording coupon usage:", error);
      return false;
    }
  },

  async createMenuItem(item: any) {
    const { data, error } = await supabase
      .from("menu_items")
      .insert(item)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateMenuItem(id: string, updates: any) {
    const { data, error } = await supabase
      .from("menu_items")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteMenuItem(id: string) {
    const { error } = await supabase
      .from("menu_items")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },

  async assignDeliveryDriver(orderId: string, driverId: string) {
    const { data, error } = await supabase
      .from("food_orders")
      .update({ 
        delivery_driver_id: driverId,
        status: 'picked_up' // Assume status change immediately or handle separately
      })
      .eq("id", orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};