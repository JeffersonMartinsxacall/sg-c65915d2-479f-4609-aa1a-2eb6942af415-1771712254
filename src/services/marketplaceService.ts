import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

// Tipos auxiliares para facilitar o uso
type Store = Database["public"]["Tables"]["stores"]["Row"];
type Product = Database["public"]["Tables"]["products"]["Row"];
type Order = Database["public"]["Tables"]["orders"]["Row"];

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
    businessType?: "individual" | "company";
    cpfCnpj?: string;
  }): Promise<any> {
    const { data: store, error } = await supabase
      .from("stores")
      .insert({
        owner_id: data.ownerId,
        name: data.name,
        slug: data.slug,
        store_category_id: data.categoryId,
        description: data.description,
        logo_url: data.logo,
        banner_url: data.banner,
        phone: data.phone,
        email: data.email,
        address: data.address,
        // Campos que existem na tabela stores segundo o schema
        business_type: data.businessType || "individual",
        cpf_cnpj: data.cpfCnpj,
        is_active: true,
        verification_status: "pending",
        // Cidade precisa ser resolvida para ID se possível, ou usar o texto se a coluna permitir
        // O schema diz que stores tem city_id (uuid), então precisamos do ID da cidade
        city_id: data.city // Assumindo que data.city é o UUID da cidade
      } as any) // Usando as any para evitar erros de tipagem estritos se houver divergência
      .select()
      .single();

    if (error) throw error;
    return store;
  },

  // Buscar loja por ID
  async getById(storeId: string): Promise<any> {
    const { data, error } = await supabase
      .from("stores")
      .select(`
        *,
        store_categories(*),
        store_verification_documents(*),
        shipping_methods(*)
      `)
      .eq("id", storeId)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar loja por slug
  async getBySlug(slug: string): Promise<any> {
    const { data, error } = await supabase
      .from("stores")
      .select(`
        *,
        store_categories(*),
        store_verification_documents(*),
        shipping_methods(*)
      `)
      .eq("slug", slug)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar lojas do usuário
  async getUserStores(userId: string): Promise<any[]> {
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
    cityId?: string;
    isVerified?: boolean;
    searchQuery?: string;
    limit?: number;
    offset?: number;
  }): Promise<any[]> {
    let query = supabase
      .from("stores")
      .select(`
        *,
        store_categories(*)
      `)
      .eq("is_active", true);

    if (filters.categoryId) {
      query = query.eq("store_category_id", filters.categoryId);
    }

    if (filters.cityId) {
      query = query.eq("city_id", filters.cityId);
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
  async update(storeId: string, data: Partial<Store>): Promise<any> {
    const { data: store, error } = await supabase
      .from("stores")
      .update(data)
      .eq("id", storeId)
      .select()
      .single();

    if (error) throw error;
    return store;
  },
};

// ==========================================
// STORE VERIFICATION
// ==========================================

export const storeVerification = {
  // Enviar documentos para verificação
  async submit(data: {
    storeId: string;
    documentType: "cpf" | "cnpj" | "id_front" | "id_back" | "proof_of_address" | "business_license" | "bank_account";
    documentNumber?: string;
    documentUrl: string;
  }): Promise<any> {
    const { data: verification, error } = await supabase
      .from("store_verification_documents")
      .insert({
        store_id: data.storeId,
        document_type: data.documentType,
        document_number: data.documentNumber,
        document_url: data.documentUrl,
        status: "pending",
      })
      .select()
      .single();

    if (error) throw error;
    return verification;
  },

  // Buscar documentos da loja
  async getByStore(storeId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from("store_verification_documents")
      .select("*")
      .eq("store_id", storeId)
      .order("created_at", { ascending: false });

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
    slug?: string;
    description?: string;
    price: number;
    compareAtPrice?: number;
    cost?: number;
    sku?: string;
    barcode?: string;
    stock: number;
    minStock?: number;
    weight?: number;
    images?: string[];
    specifications?: Record<string, string>;
    hasWarranty?: boolean;
    warrantyMonths?: number;
  }): Promise<any> {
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
        cost_price: data.cost,
        sku: data.sku,
        barcode: data.barcode,
        stock: data.stock, // Tabela products usa 'stock'
        min_stock_alert: data.minStock,
        weight_kg: data.weight,
        images: data.images || [],
        specifications: data.specifications as any,
        has_warranty: data.hasWarranty,
        warranty_months: data.warrantyMonths,
        is_available: true,
        // Service Type é obrigatório e enum
        service_type: 'ecommerce' 
      } as any)
      .select()
      .single();

    if (error) throw error;
    return product;
  },

  // Buscar produto por ID
  async getById(productId: string): Promise<any> {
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

    return data;
  },

  // Buscar produtos da loja
  async getStoreProducts(storeId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from("products")
      .select(`
        *,
        product_categories(*)
      `)
      .eq("store_id", storeId)
      .eq("is_available", true)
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
    limit?: number;
    offset?: number;
  }): Promise<any[]> {
    let query = supabase
      .from("products")
      .select(`
        *,
        stores(*),
        product_categories(*)
      `)
      .eq("is_available", true);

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
      query = query.gt("stock", 0);
    }

    if (filters.searchQuery) {
      query = query.or(`name.ilike.%${filters.searchQuery}%,description.ilike.%${filters.searchQuery}%`);
    }

    query = query
      .order("created_at", { ascending: false })
      .range(filters.offset || 0, (filters.offset || 0) + (filters.limit || 24) - 1);

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Atualizar produto
  async update(productId: string, data: Partial<Product>): Promise<any> {
    const { data: product, error } = await supabase
      .from("products")
      .update(data)
      .eq("id", productId)
      .select()
      .single();

    if (error) throw error;
    return product;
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
    price: number;
  }): Promise<any> {
    // Verificar se item já existe no carrinho
    const { data: existing } = await supabase
      .from("shopping_cart")
      .select("*")
      .eq("user_id", data.userId)
      .eq("product_id", data.productId)
      .eq("variation_id", data.variationId || null)
      .maybeSingle();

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
          price_snapshot: data.price
        })
        .select()
        .single();

      if (error) throw error;
      return item;
    }
  },

  // Buscar carrinho do usuário
  async getCart(userId: string): Promise<any[]> {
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

  // Remover item
  async removeItem(cartItemId: string): Promise<void> {
    const { error } = await supabase.from("shopping_cart").delete().eq("id", cartItemId);

    if (error) throw error;
  },

  // Limpar carrinho
  async clearCart(userId: string): Promise<void> {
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
    storeId?: string; // Se for pedido de uma loja específica
    items: Array<{
      productId: string;
      name: string;
      quantity: number;
      price: number;
    }>;
    deliveryAddress: string;
    subtotal: number;
    deliveryFee: number;
    total: number;
    paymentMethod: string;
    serviceType: 'ecommerce' | 'grocery';
    cityId: string;
  }): Promise<any> {
    // Criar pedido principal
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_id: data.customerId,
        store_id: data.storeId,
        city_id: data.cityId,
        service_type: data.serviceType,
        status: "pending",
        subtotal: data.subtotal,
        delivery_fee: data.deliveryFee,
        total: data.total,
        delivery_address: data.deliveryAddress,
        payment_method: data.paymentMethod,
        payment_status: "pending", // Assumindo que existe, ou será null
      } as any)
      .select()
      .single();

    if (orderError) throw orderError;

    // Criar itens do pedido (tabela order_items)
    const orderItems = data.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    }));

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

    if (itemsError) throw itemsError;

    // Limpar carrinho após pedido
    await cartService.clearCart(data.customerId);

    return order;
  },

  // Buscar pedido por ID
  async getById(orderId: string): Promise<any> {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items(*),
        order_tracking(*),
        stores(*)
      `)
      .eq("id", orderId)
      .single();

    if (error) throw error;
    return data;
  },

  // Buscar pedidos do cliente
  async getCustomerOrders(customerId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items(*),
        stores(*)
      `)
      .eq("customer_id", customerId)
      .in('service_type', ['ecommerce', 'grocery'])
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },
};

// ==========================================
// CATEGORIES
// ==========================================

export const categoryService = {
  // Buscar categorias de lojas
  async getStoreCategories(type?: 'ecommerce' | 'grocery'): Promise<any[]> {
    let query = supabase
      .from("store_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (type) {
      query = query.eq("type", type);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },

  // Buscar categorias de produtos
  async getProductCategories(storeCategoryId?: string): Promise<any[]> {
    let query = supabase
      .from("product_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (storeCategoryId) {
      query = query.eq("store_category_id", storeCategoryId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data || [];
  },
};

// ==========================================
// REVIEWS
// ==========================================

export const reviewService = {
  // Buscar reviews do produto
  async getProductReviews(productId: string): Promise<any[]> {
    try {
      // Usando any para quebrar a recursividade de tipos do Supabase
      const result = await supabase
        .from("product_reviews")
        .select(`
          *,
          profiles:user_id(full_name, avatar_url)
        `)
        .eq("product_id", productId)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (result.error) throw result.error;
      return result.data as any[] || [];
    } catch (error) {
      console.error("Error fetching product reviews:", error);
      throw error;
    }
  },

  // Criar review
  async create(data: {
    userId: string;
    productId: string;
    rating: number;
    comment?: string;
    images?: string[];
  }): Promise<any> {
    try {
      const result = await supabase
        .from("product_reviews")
        .insert({
          user_id: data.userId,
          product_id: data.productId,
          rating: data.rating,
          comment: data.comment,
          images: data.images,
          status: "pending"
        } as any)
        .select()
        .single();

      if (result.error) throw result.error;
      return result.data;
    } catch (error) {
      console.error("Error creating review:", error);
      throw error;
    }
  }
};

// Export unificado
export const marketplaceService = {
  stores: storeService,
  verification: storeVerification,
  products: productService,
  cart: cartService,
  orders: orderService,
  categories: categoryService,
  reviews: reviewService,
};