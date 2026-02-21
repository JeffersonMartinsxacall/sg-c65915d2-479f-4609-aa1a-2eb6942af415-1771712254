import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Tables = Database["public"]["Tables"];
type Store = Tables["stores"]["Row"];
type Product = Tables["products"]["Row"];
type Order = Tables["orders"]["Row"];
type StoreCategory = Tables["store_categories"]["Row"];
type ProductCategory = Tables["product_categories"]["Row"];

// ==========================================
// STORE MANAGEMENT
// ==========================================

export const storeService = {
  // Criar loja
  async create(data: {
    ownerId: string;
    name: string;
    slug: string;
    categoryId: string;
    description?: string;
    logo?: string;
    banner?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
  }) {
    const { data: store, error } = await supabase
      .from("stores")
      .insert({
        owner_id: data.ownerId,
        name: data.name,
        slug: data.slug,
        category_id: data.categoryId,
        description: data.description,
        logo_url: data.logo,
        banner_url: data.banner,
        phone: data.phone,
        email: data.email,
        address: data.address,
        city: data.city,
        state: data.state,
        postal_code: data.postalCode,
        is_active: true,
        verification_status: "pending",
      })
      .select()
      .single();

    if (error) throw error;
    return store;
  },

  // Buscar loja por ID
  async getById(storeId: string) {
    const { data, error } = await supabase
      .from("stores")
      .select(`
        *,
        store_categories(*),
        store_verification(*),
        store_badges(*)
      `)
      .eq("id", storeId)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar loja por slug
  async getBySlug(slug: string) {
    const { data, error } = await supabase
      .from("stores")
      .select(`
        *,
        store_categories(*),
        store_verification(*),
        store_badges(*)
      `)
      .eq("slug", slug)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar lojas do usuário
  async getUserStores(userId: string) {
    const { data, error } = await supabase
      .from("stores")
      .select(`
        *,
        store_categories(*)
      `)
      .eq("owner_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Buscar lojas com filtros
  async search(filters: {
    categoryId?: string;
    city?: string;
    isVerified?: boolean;
    searchQuery?: string;
    limit?: number;
    offset?: number;
  }) {
    let query = supabase
      .from("stores")
      .select(`
        *,
        store_categories(*),
        store_badges(*)
      `)
      .eq("is_active", true);

    if (filters.categoryId) {
      query = query.eq("category_id", filters.categoryId);
    }

    if (filters.city) {
      query = query.eq("city", filters.city);
    }

    if (filters.isVerified !== undefined) {
      query = query.eq("is_verified", filters.isVerified);
    }

    if (filters.searchQuery) {
      query = query.or(`name.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`);
    }

    query = query
      .order("total_sales", { ascending: false })
      .range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 20) - 1);

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Atualizar loja
  async update(storeId: string, data: Partial<Store>) {
    const { data: store, error } = await supabase
      .from("stores")
      .update(data)
      .eq("id", storeId)
      .select()
      .single();

    if (error) throw error;
    return store;
  },

  // Estatísticas da loja
  async getStats(storeId: string) {
    const { data, error } = await supabase
      .from("stores")
      .select("total_sales, total_orders, average_rating, total_reviews")
      .eq("id", storeId)
      .single();

    if (error) throw error;
    return data;
  },
};

// ==========================================
// STORE VERIFICATION
// ==========================================

export const storeVerification = {
  // Enviar documentos para verificação
  async submit(data: {
    storeId: string;
    documentType: string;
    documentNumber: string;
    documentUrl: string;
    businessName?: string;
    businessType?: string;
  }) {
    const { data: verification, error } = await supabase
      .from("store_verification")
      .insert({
        store_id: data.storeId,
        document_type: data.documentType,
        document_number: data.documentNumber,
        document_url: data.documentUrl,
        business_name: data.businessName,
        business_type: data.businessType,
        verification_status: "pending",
      })
      .select()
      .single();

    if (error) throw error;
    return verification;
  },

  // Buscar verificação da loja
  async getByStore(storeId: string) {
    const { data, error } = await supabase
      .from("store_verification")
      .select("*")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Aprovar verificação (Admin)
  async approve(verificationId: string, verifiedBy: string) {
    const { data: verification, error: verificationError } = await supabase
      .from("store_verification")
      .update({
        verification_status: "approved",
        verified_at: new Date().toISOString(),
        verified_by: verifiedBy,
      })
      .eq("id", verificationId)
      .select()
      .single();

    if (verificationError) throw verificationError;

    // Atualizar status da loja
    const { error: storeError } = await supabase
      .from("stores")
      .update({
        is_verified: true,
        verification_status: "approved",
        verified_at: new Date().toISOString(),
      })
      .eq("id", verification.store_id);

    if (storeError) throw storeError;

    // Conceder badge "verified"
    await storeBadges.award(verification.store_id, "verified");

    return verification;
  },

  // Rejeitar verificação (Admin)
  async reject(verificationId: string, reason: string) {
    const { data, error } = await supabase
      .from("store_verification")
      .update({
        verification_status: "rejected",
        rejection_reason: reason,
      })
      .eq("id", verificationId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};

// ==========================================
// STORE BADGES
// ==========================================

export const storeBadges = {
  // Conceder badge
  async award(storeId: string, badgeName: string) {
    const { data, error } = await supabase
      .from("store_badges")
      .insert({
        store_id: storeId,
        badge_name: badgeName,
        awarded_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      // Ignorar se já existe
      if (error.code === "23505") return null;
      throw error;
    }
    return data;
  },

  // Buscar badges da loja
  async getByStore(storeId: string) {
    const { data, error } = await supabase
      .from("store_badges")
      .select("*")
      .eq("store_id", storeId)
      .order("awarded_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },
};

// ==========================================
// PRODUCT MANAGEMENT
// ==========================================

export const productService = {
  // Criar produto
  async create(data: {
    storeId: string;
    categoryId: string;
    name: string;
    slug: string;
    description?: string;
    price: number;
    compareAtPrice?: number;
    cost?: number;
    sku?: string;
    barcode?: string;
    stock: number;
    minStock?: number;
    weight?: number;
    dimensions?: { length: number; width: number; height: number };
    images?: string[];
    specifications?: Record<string, string>;
    tags?: string[];
    warranty?: string;
    requiresShipping?: boolean;
  }) {
    const { data: product, error } = await supabase
      .from("products")
      .insert({
        store_id: data.storeId,
        category_id: data.categoryId,
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        compare_at_price: data.compareAtPrice,
        cost_per_item: data.cost,
        sku: data.sku,
        barcode: data.barcode,
        stock_quantity: data.stock,
        min_stock_level: data.minStock,
        weight_kg: data.weight,
        dimensions_cm: data.dimensions,
        images: data.images || [],
        specifications: data.specifications,
        tags: data.tags,
        warranty_info: data.warranty,
        requires_shipping: data.requiresShipping !== false,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    return product;
  },

  // Buscar produto por ID
  async getById(productId: string) {
    const { data, error } = await supabase
      .from("products")
      .select(`
        *,
        stores(*),
        product_categories(*),
        product_variations(*),
        product_reviews(*)
      `)
      .eq("id", productId)
      .single();

    if (error) throw error;

    // Incrementar views
    await supabase.rpc("increment_product_views", { product_id: productId });

    return data;
  },

  // Buscar produtos da loja
  async getStoreProducts(storeId: string) {
    const { data, error } = await supabase
      .from("products")
      .select(`
        *,
        product_categories(*)
      `)
      .eq("store_id", storeId)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Buscar produtos com filtros
  async search(filters: {
    categoryId?: string;
    storeId?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    searchQuery?: string;
    tags?: string[];
    sortBy?: "price_asc" | "price_desc" | "newest" | "popular";
    limit?: number;
    offset?: number;
  }) {
    let query = supabase
      .from("products")
      .select(`
        *,
        stores(*),
        product_categories(*)
      `)
      .eq("is_active", true);

    if (filters.categoryId) {
      query = query.eq("category_id", filters.categoryId);
    }

    if (filters.storeId) {
      query = query.eq("store_id", filters.storeId);
    }

    if (filters.minPrice !== undefined) {
      query = query.gte("price", filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      query = query.lte("price", filters.maxPrice);
    }

    if (filters.inStock) {
      query = query.gt("stock_quantity", 0);
    }

    if (filters.searchQuery) {
      query = query.or(`name.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`);
    }

    if (filters.tags && filters.tags.length > 0) {
      query = query.contains("tags", filters.tags);
    }

    // Ordenação
    switch (filters.sortBy) {
      case "price_asc":
        query = query.order("price", { ascending: true });
        break;
      case "price_desc":
        query = query.order("price", { ascending: false });
        break;
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "popular":
        query = query.order("total_sales", { ascending: false });
        break;
      default:
        query = query.order("created_at", { ascending: false });
    }

    query = query.range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 24) - 1);

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Atualizar produto
  async update(productId: string, data: Partial<Product>) {
    const { data: product, error } = await supabase
      .from("products")
      .update(data)
      .eq("id", productId)
      .select()
      .single();

    if (error) throw error;
    return product;
  },

  // Atualizar estoque
  async updateStock(productId: string, quantity: number) {
    const { data, error } = await supabase
      .from("products")
      .update({ stock_quantity: quantity })
      .eq("id", productId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Decrementar estoque (ao vender)
  async decrementStock(productId: string, quantity: number) {
    const { data, error } = await supabase.rpc("decrement_product_stock", {
      product_id: productId,
      quantity,
    });

    if (error) throw error;
    return data;
  },
};

// ==========================================
// PRODUCT REVIEWS
// ==========================================

export const productReviews = {
  // Criar review
  async create(data: {
    productId: string;
    orderId: string;
    userId: string;
    rating: number;
    comment?: string;
    images?: string[];
  }) {
    const { data: review, error } = await supabase
      .from("product_reviews")
      .insert({
        product_id: data.productId,
        order_id: data.orderId,
        user_id: data.userId,
        rating: data.rating,
        comment: data.comment,
        images: data.images,
      })
      .select()
      .single();

    if (error) throw error;
    return review;
  },

  // Buscar reviews do produto
  async getByProduct(productId: string) {
    const { data, error } = await supabase
      .from("product_reviews")
      .select(`
        *,
        profiles(full_name, avatar_url)
      `)
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },
};

// ==========================================
// SHOPPING CART
// ==========================================

export const cartService = {
  // Adicionar item ao carrinho
  async addItem(data: {
    userId: string;
    productId: string;
    variationId?: string;
    quantity: number;
  }) {
    // Verificar se item já existe no carrinho
    const { data: existing } = await supabase
      .from("shopping_cart")
      .select("*")
      .eq("user_id", data.userId)
      .eq("product_id", data.productId)
      .eq("variation_id", data.variationId || null)
      .single();

    if (existing) {
      // Atualizar quantidade
      const { data: updated, error } = await supabase
        .from("shopping_cart")
        .update({ quantity: existing.quantity + data.quantity })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) throw error;
      return updated;
    } else {
      // Criar novo item
      const { data: item, error } = await supabase
        .from("shopping_cart")
        .insert({
          user_id: data.userId,
          product_id: data.productId,
          variation_id: data.variationId,
          quantity: data.quantity,
        })
        .select()
        .single();

      if (error) throw error;
      return item;
    }
  },

  // Buscar carrinho do usuário
  async getCart(userId: string) {
    const { data, error } = await supabase
      .from("shopping_cart")
      .select(`
        *,
        products(*,stores(*)),
        product_variations(*)
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Atualizar quantidade
  async updateQuantity(cartItemId: string, quantity: number) {
    const { data, error } = await supabase
      .from("shopping_cart")
      .update({ quantity })
      .eq("id", cartItemId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Remover item
  async removeItem(cartItemId: string) {
    const { error } = await supabase.from("shopping_cart").delete().eq("id", cartItemId);

    if (error) throw error;
  },

  // Limpar carrinho
  async clearCart(userId: string) {
    const { error } = await supabase.from("shopping_cart").delete().eq("user_id", userId);

    if (error) throw error;
  },
};

// ==========================================
// ORDER MANAGEMENT
// ==========================================

export const orderService = {
  // Criar pedido
  async create(data: {
    customerId: string;
    items: Array<{
      productId: string;
      variationId?: string;
      quantity: number;
      price: number;
    }>;
    shippingAddress: {
      street: string;
      number: string;
      complement?: string;
      neighborhood: string;
      city: string;
      state: string;
      postalCode: string;
    };
    shippingMethod: string;
    shippingCost: number;
    paymentMethod: string;
  }) {
    // Calcular totais
    const subtotal = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = subtotal + data.shippingCost;

    // Criar pedido principal
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_id: data.customerId,
        status: "pending",
        subtotal,
        shipping_cost: data.shippingCost,
        total_amount: total,
        shipping_address: data.shippingAddress,
        shipping_method: data.shippingMethod,
        payment_method: data.paymentMethod,
        payment_status: "pending",
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Criar itens do pedido
    const orderItems = data.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      variation_id: item.variationId,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.price * item.quantity,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

    if (itemsError) throw itemsError;

    // Decrementar estoque
    for (const item of data.items) {
      await productService.decrementStock(item.productId, item.quantity);
    }

    // Limpar carrinho
    await cartService.clearCart(data.customerId);

    return order;
  },

  // Buscar pedido por ID
  async getById(orderId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items(*,products(*,stores(*))),
        order_tracking(*)
      `)
      .eq("id", orderId)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar pedidos do cliente
  async getCustomerOrders(customerId: string) {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items(*,products(*,stores(*)))
      `)
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Buscar pedidos da loja
  async getStoreOrders(storeId: string) {
    const { data, error } = await supabase
      .from("order_items")
      .select(`
        *,
        orders(*),
        products(*)
      `)
      .eq("products.store_id", storeId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  // Atualizar status do pedido
  async updateStatus(orderId: string, status: string) {
    const { data, error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Adicionar rastreamento
  async addTracking(data: {
    orderId: string;
    status: string;
    description?: string;
    location?: { lat: number; lng: number };
  }) {
    const { data: tracking, error } = await supabase
      .from("order_tracking")
      .insert({
        order_id: data.orderId,
        status: data.status,
        description: data.description,
        location: data.location,
        timestamp: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return tracking;
  },
};

// ==========================================
// CATEGORIES
// ==========================================

export const categoryService = {
  // Buscar categorias de lojas
  async getStoreCategories() {
    const { data, error } = await supabase
      .from("store_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Buscar categorias de produtos (hierárquicas)
  async getProductCategories(parentId?: string) {
    let query = supabase
      .from("product_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (parentId) {
      query = query.eq("parent_id", parentId);
    } else {
      query = query.is("parent_id", null);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Árvore completa de categorias
  async getCategoryTree() {
    const { data, error } = await supabase
      .from("product_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw error;

    // Organizar em árvore
    const categoryMap = new Map();
    const roots: any[] = [];

    // Primeiro passo: criar map
    data?.forEach((cat) => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // Segundo passo: organizar hierarquia
    data?.forEach((cat) => {
      const category = categoryMap.get(cat.id);
      if (cat.parent_id) {
        const parent = categoryMap.get(cat.parent_id);
        if (parent) {
          parent.children.push(category);
        }
      } else {
        roots.push(category);
      }
    });

    return roots;
  },
};

// Export unificado
export const marketplaceService = {
  stores: storeService,
  verification: storeVerification,
  badges: storeBadges,
  products: productService,
  reviews: productReviews,
  cart: cartService,
  orders: orderService,
  categories: categoryService,
};