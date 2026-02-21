 
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      cities: {
        Row: {
          city_manager_id: string | null
          commission_rate: number | null
          country: string
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          state: string
          updated_at: string | null
        }
        Insert: {
          city_manager_id?: string | null
          commission_rate?: number | null
          country?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          state: string
          updated_at?: string | null
        }
        Update: {
          city_manager_id?: string | null
          commission_rate?: number | null
          country?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          state?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cities_city_manager_id_fkey"
            columns: ["city_manager_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_usage: {
        Row: {
          coupon_id: string | null
          discount_amount: number
          id: string
          order_id: string | null
          used_at: string | null
          user_id: string | null
        }
        Insert: {
          coupon_id?: string | null
          discount_amount: number
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id?: string | null
        }
        Update: {
          coupon_id?: string | null
          discount_amount?: number
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coupon_usage_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_usage_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "food_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          city_id: string | null
          code: string
          created_at: string | null
          description: string | null
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean | null
          max_discount: number | null
          min_order_value: number | null
          per_user_limit: number | null
          restaurant_id: string | null
          usage_count: number | null
          usage_limit: number | null
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          city_id?: string | null
          code: string
          created_at?: string | null
          description?: string | null
          discount_type: string
          discount_value: number
          id?: string
          is_active?: boolean | null
          max_discount?: number | null
          min_order_value?: number | null
          per_user_limit?: number | null
          restaurant_id?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          city_id?: string | null
          code?: string
          created_at?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean | null
          max_discount?: number | null
          min_order_value?: number | null
          per_user_limit?: number | null
          restaurant_id?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coupons_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupons_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_validation_logs: {
        Row: {
          confidence_score: number | null
          created_at: string | null
          crm: string
          id: string
          prescription_id: string | null
          uf: string
          validated_by: string | null
          validation_method: string | null
          validation_notes: string | null
          validation_result: string | null
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string | null
          crm: string
          id?: string
          prescription_id?: string | null
          uf: string
          validated_by?: string | null
          validation_method?: string | null
          validation_notes?: string | null
          validation_result?: string | null
        }
        Update: {
          confidence_score?: number | null
          created_at?: string | null
          crm?: string
          id?: string
          prescription_id?: string | null
          uf?: string
          validated_by?: string | null
          validation_method?: string | null
          validation_notes?: string | null
          validation_result?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_validation_logs_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "digital_prescriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_validation_logs_validated_by_fkey"
            columns: ["validated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      digital_prescriptions: {
        Row: {
          approval_notes: string | null
          approved_at: string | null
          created_at: string | null
          customer_id: string
          doctor_crm: string | null
          doctor_name: string | null
          expiry_date: string | null
          extracted_data: Json | null
          id: string
          ocr_raw_text: string | null
          pharmacist_id: string | null
          pharmacy_id: string | null
          prescription_date: string | null
          prescription_image_url: string
          rejection_reason: string | null
          status: Database["public"]["Enums"]["prescription_status"]
          updated_at: string | null
        }
        Insert: {
          approval_notes?: string | null
          approved_at?: string | null
          created_at?: string | null
          customer_id: string
          doctor_crm?: string | null
          doctor_name?: string | null
          expiry_date?: string | null
          extracted_data?: Json | null
          id?: string
          ocr_raw_text?: string | null
          pharmacist_id?: string | null
          pharmacy_id?: string | null
          prescription_date?: string | null
          prescription_image_url: string
          rejection_reason?: string | null
          status?: Database["public"]["Enums"]["prescription_status"]
          updated_at?: string | null
        }
        Update: {
          approval_notes?: string | null
          approved_at?: string | null
          created_at?: string | null
          customer_id?: string
          doctor_crm?: string | null
          doctor_name?: string | null
          expiry_date?: string | null
          extracted_data?: Json | null
          id?: string
          ocr_raw_text?: string | null
          pharmacist_id?: string | null
          pharmacy_id?: string | null
          prescription_date?: string | null
          prescription_image_url?: string
          rejection_reason?: string | null
          status?: Database["public"]["Enums"]["prescription_status"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "digital_prescriptions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "digital_prescriptions_pharmacist_id_fkey"
            columns: ["pharmacist_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "digital_prescriptions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      food_orders: {
        Row: {
          accepted_at: string | null
          cancelled_at: string | null
          completed_at: string | null
          created_at: string | null
          customer_id: string
          delivered_at: string | null
          delivering_at: string | null
          delivery_address: string
          delivery_driver_id: string | null
          delivery_fee: number
          delivery_instructions: string | null
          delivery_latitude: number | null
          delivery_longitude: number | null
          discount: number | null
          estimated_delivery_time: string | null
          id: string
          items: Json
          order_number: string
          payment_method: string | null
          payment_status: string | null
          picked_up_at: string | null
          preparing_at: string | null
          rating: number | null
          ready_at: string | null
          restaurant_id: string
          review_comment: string | null
          reviewed_at: string | null
          status: string | null
          subtotal: number
          total: number
          transaction_id: string | null
          updated_at: string | null
        }
        Insert: {
          accepted_at?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          customer_id: string
          delivered_at?: string | null
          delivering_at?: string | null
          delivery_address: string
          delivery_driver_id?: string | null
          delivery_fee: number
          delivery_instructions?: string | null
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          discount?: number | null
          estimated_delivery_time?: string | null
          id?: string
          items: Json
          order_number: string
          payment_method?: string | null
          payment_status?: string | null
          picked_up_at?: string | null
          preparing_at?: string | null
          rating?: number | null
          ready_at?: string | null
          restaurant_id: string
          review_comment?: string | null
          reviewed_at?: string | null
          status?: string | null
          subtotal: number
          total: number
          transaction_id?: string | null
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          cancelled_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          customer_id?: string
          delivered_at?: string | null
          delivering_at?: string | null
          delivery_address?: string
          delivery_driver_id?: string | null
          delivery_fee?: number
          delivery_instructions?: string | null
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          discount?: number | null
          estimated_delivery_time?: string | null
          id?: string
          items?: Json
          order_number?: string
          payment_method?: string | null
          payment_status?: string | null
          picked_up_at?: string | null
          preparing_at?: string | null
          rating?: number | null
          ready_at?: string | null
          restaurant_id?: string
          review_comment?: string | null
          reviewed_at?: string | null
          status?: string | null
          subtotal?: number
          total?: number
          transaction_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "food_orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "food_orders_delivery_driver_id_fkey"
            columns: ["delivery_driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "food_orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "food_orders_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      freight_items: {
        Row: {
          created_at: string | null
          depth_cm: number | null
          description: string | null
          freight_id: string
          height_cm: number | null
          id: string
          is_fragile: boolean | null
          item_name: string
          quantity: number | null
          volume_m3: number | null
          weight_kg: number | null
          width_cm: number | null
        }
        Insert: {
          created_at?: string | null
          depth_cm?: number | null
          description?: string | null
          freight_id: string
          height_cm?: number | null
          id?: string
          is_fragile?: boolean | null
          item_name: string
          quantity?: number | null
          volume_m3?: number | null
          weight_kg?: number | null
          width_cm?: number | null
        }
        Update: {
          created_at?: string | null
          depth_cm?: number | null
          description?: string | null
          freight_id?: string
          height_cm?: number | null
          id?: string
          is_fragile?: boolean | null
          item_name?: string
          quantity?: number | null
          volume_m3?: number | null
          weight_kg?: number | null
          width_cm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "freight_items_freight_id_fkey"
            columns: ["freight_id"]
            isOneToOne: false
            referencedRelation: "freight_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      freight_requests: {
        Row: {
          accepted_at: string | null
          base_price: number | null
          cancelled_at: string | null
          city_id: string
          completed_at: string | null
          created_at: string | null
          customer_id: string
          declared_value: number | null
          description: string
          driver_id: string | null
          dropoff_address: string
          dropoff_floor: number | null
          dropoff_has_elevator: boolean | null
          dropoff_latitude: number | null
          dropoff_longitude: number | null
          estimated_distance: number | null
          estimated_duration: number | null
          estimated_price: number | null
          final_price: number | null
          freight_type: Database["public"]["Enums"]["freight_type"]
          height_cm: number | null
          helper_fee: number | null
          helpers_count: number | null
          id: string
          insurance_fee: number | null
          is_fragile: boolean | null
          item_list: Json | null
          length_cm: number | null
          needs_assembly: boolean | null
          needs_disassembly: boolean | null
          needs_helpers: boolean | null
          needs_packaging: boolean | null
          payment_method: string | null
          photos: string[] | null
          pickup_address: string
          pickup_floor: number | null
          pickup_has_elevator: boolean | null
          pickup_latitude: number | null
          pickup_longitude: number | null
          request_number: string
          scheduled_date: string | null
          service_fee: number | null
          special_instructions: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["freight_status"] | null
          total_volume: number | null
          total_weight: number | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
          width_cm: number | null
        }
        Insert: {
          accepted_at?: string | null
          base_price?: number | null
          cancelled_at?: string | null
          city_id: string
          completed_at?: string | null
          created_at?: string | null
          customer_id: string
          declared_value?: number | null
          description: string
          driver_id?: string | null
          dropoff_address: string
          dropoff_floor?: number | null
          dropoff_has_elevator?: boolean | null
          dropoff_latitude?: number | null
          dropoff_longitude?: number | null
          estimated_distance?: number | null
          estimated_duration?: number | null
          estimated_price?: number | null
          final_price?: number | null
          freight_type: Database["public"]["Enums"]["freight_type"]
          height_cm?: number | null
          helper_fee?: number | null
          helpers_count?: number | null
          id?: string
          insurance_fee?: number | null
          is_fragile?: boolean | null
          item_list?: Json | null
          length_cm?: number | null
          needs_assembly?: boolean | null
          needs_disassembly?: boolean | null
          needs_helpers?: boolean | null
          needs_packaging?: boolean | null
          payment_method?: string | null
          photos?: string[] | null
          pickup_address: string
          pickup_floor?: number | null
          pickup_has_elevator?: boolean | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          request_number: string
          scheduled_date?: string | null
          service_fee?: number | null
          special_instructions?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["freight_status"] | null
          total_volume?: number | null
          total_weight?: number | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
          width_cm?: number | null
        }
        Update: {
          accepted_at?: string | null
          base_price?: number | null
          cancelled_at?: string | null
          city_id?: string
          completed_at?: string | null
          created_at?: string | null
          customer_id?: string
          declared_value?: number | null
          description?: string
          driver_id?: string | null
          dropoff_address?: string
          dropoff_floor?: number | null
          dropoff_has_elevator?: boolean | null
          dropoff_latitude?: number | null
          dropoff_longitude?: number | null
          estimated_distance?: number | null
          estimated_duration?: number | null
          estimated_price?: number | null
          final_price?: number | null
          freight_type?: Database["public"]["Enums"]["freight_type"]
          height_cm?: number | null
          helper_fee?: number | null
          helpers_count?: number | null
          id?: string
          insurance_fee?: number | null
          is_fragile?: boolean | null
          item_list?: Json | null
          length_cm?: number | null
          needs_assembly?: boolean | null
          needs_disassembly?: boolean | null
          needs_helpers?: boolean | null
          needs_packaging?: boolean | null
          payment_method?: string | null
          photos?: string[] | null
          pickup_address?: string
          pickup_floor?: number | null
          pickup_has_elevator?: boolean | null
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          request_number?: string
          scheduled_date?: string | null
          service_fee?: number | null
          special_instructions?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["freight_status"] | null
          total_volume?: number | null
          total_weight?: number | null
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
          width_cm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "freight_requests_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freight_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "freight_requests_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      medications: {
        Row: {
          active_ingredient: string
          barcode: string | null
          category: Database["public"]["Enums"]["medication_category"]
          concentration: string | null
          contraindications: string | null
          created_at: string | null
          description: string | null
          dosage_form: string | null
          id: string
          image_url: string | null
          indications: string | null
          is_available: boolean | null
          manufacturer: string
          min_stock_alert: number | null
          name: string
          package_size: string | null
          pharmacy_id: string | null
          price: number
          requires_prescription: boolean | null
          stock_quantity: number
          updated_at: string | null
        }
        Insert: {
          active_ingredient: string
          barcode?: string | null
          category?: Database["public"]["Enums"]["medication_category"]
          concentration?: string | null
          contraindications?: string | null
          created_at?: string | null
          description?: string | null
          dosage_form?: string | null
          id?: string
          image_url?: string | null
          indications?: string | null
          is_available?: boolean | null
          manufacturer: string
          min_stock_alert?: number | null
          name: string
          package_size?: string | null
          pharmacy_id?: string | null
          price: number
          requires_prescription?: boolean | null
          stock_quantity?: number
          updated_at?: string | null
        }
        Update: {
          active_ingredient?: string
          barcode?: string | null
          category?: Database["public"]["Enums"]["medication_category"]
          concentration?: string | null
          contraindications?: string | null
          created_at?: string | null
          description?: string | null
          dosage_form?: string | null
          id?: string
          image_url?: string | null
          indications?: string | null
          is_available?: boolean | null
          manufacturer?: string
          min_stock_alert?: number | null
          name?: string
          package_size?: string | null
          pharmacy_id?: string | null
          price?: number
          requires_prescription?: boolean | null
          stock_quantity?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medications_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          name: string
          restaurant_id: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          restaurant_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          restaurant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "menu_categories_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          allergens: string[] | null
          calories: number | null
          category: string | null
          category_id: string | null
          created_at: string | null
          customization_options: Json | null
          description: string | null
          id: string
          image_url: string | null
          is_available: boolean | null
          name: string
          preparation_time: number | null
          price: number
          restaurant_id: string
        }
        Insert: {
          allergens?: string[] | null
          calories?: number | null
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          customization_options?: Json | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          name: string
          preparation_time?: number | null
          price: number
          restaurant_id: string
        }
        Update: {
          allergens?: string[] | null
          calories?: number | null
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          customization_options?: Json | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          name?: string
          preparation_time?: number | null
          price?: number
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "menu_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          menu_item_id: string | null
          name: string
          notes: string | null
          order_id: string
          price: number
          product_id: string | null
          quantity: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          menu_item_id?: string | null
          name: string
          notes?: string | null
          order_id: string
          price: number
          product_id?: string | null
          quantity?: number
        }
        Update: {
          created_at?: string | null
          id?: string
          menu_item_id?: string | null
          name?: string
          notes?: string | null
          order_id?: string
          price?: number
          product_id?: string | null
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_menu_item_id_fkey"
            columns: ["menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_tracking: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          latitude: number | null
          location: string | null
          longitude: number | null
          order_id: string
          status: string
          title: string
          updated_by: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          order_id: string
          status: string
          title: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          latitude?: number | null
          location?: string | null
          longitude?: number | null
          order_id?: string
          status?: string
          title?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_tracking_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_tracking_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          city_id: string
          confirmed_at: string | null
          created_at: string | null
          customer_id: string
          delivered_at: string | null
          delivery_address: string
          delivery_fee: number | null
          delivery_latitude: number | null
          delivery_longitude: number | null
          driver_id: string | null
          id: string
          notes: string | null
          payment_method: string | null
          restaurant_id: string | null
          service_fee: number | null
          service_type: Database["public"]["Enums"]["service_type"]
          status: Database["public"]["Enums"]["order_status"] | null
          store_id: string | null
          subtotal: number
          total: number
        }
        Insert: {
          city_id: string
          confirmed_at?: string | null
          created_at?: string | null
          customer_id: string
          delivered_at?: string | null
          delivery_address: string
          delivery_fee?: number | null
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          restaurant_id?: string | null
          service_fee?: number | null
          service_type: Database["public"]["Enums"]["service_type"]
          status?: Database["public"]["Enums"]["order_status"] | null
          store_id?: string | null
          subtotal: number
          total: number
        }
        Update: {
          city_id?: string
          confirmed_at?: string | null
          created_at?: string | null
          customer_id?: string
          delivered_at?: string | null
          delivery_address?: string
          delivery_fee?: number | null
          delivery_latitude?: number | null
          delivery_longitude?: number | null
          driver_id?: string | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          restaurant_id?: string | null
          service_fee?: number | null
          service_type?: Database["public"]["Enums"]["service_type"]
          status?: Database["public"]["Enums"]["order_status"] | null
          store_id?: string | null
          subtotal?: number
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_gateway_logs: {
        Row: {
          created_at: string | null
          duration_ms: number | null
          error_code: string | null
          error_message: string | null
          gateway: string
          http_status: number | null
          id: string
          operation: string
          payout_id: string | null
          request_payload: Json | null
          response_payload: Json | null
          success: boolean | null
          transaction_id: string | null
        }
        Insert: {
          created_at?: string | null
          duration_ms?: number | null
          error_code?: string | null
          error_message?: string | null
          gateway: string
          http_status?: number | null
          id?: string
          operation: string
          payout_id?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          success?: boolean | null
          transaction_id?: string | null
        }
        Update: {
          created_at?: string | null
          duration_ms?: number | null
          error_code?: string | null
          error_message?: string | null
          gateway?: string
          http_status?: number | null
          id?: string
          operation?: string
          payout_id?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          success?: boolean | null
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_gateway_logs_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_gateway_logs_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          brand: string | null
          created_at: string | null
          gateway: string
          id: string
          is_default: boolean | null
          last_four: string | null
          metadata: Json | null
          token: string | null
          type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          brand?: string | null
          created_at?: string | null
          gateway: string
          id?: string
          is_default?: boolean | null
          last_four?: string | null
          metadata?: Json | null
          token?: string | null
          type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          brand?: string | null
          created_at?: string | null
          gateway?: string
          id?: string
          is_default?: boolean | null
          last_four?: string | null
          metadata?: Json | null
          token?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_splits: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          percentage: number | null
          processed_at: string | null
          recipient_id: string
          recipient_type: string
          status: string | null
          transaction_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          percentage?: number | null
          processed_at?: string | null
          recipient_id: string
          recipient_type: string
          status?: string | null
          transaction_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          percentage?: number | null
          processed_at?: string | null
          recipient_id?: string
          recipient_type?: string
          status?: string | null
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_splits_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_splits_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_accounts: {
        Row: {
          account_digit: string | null
          account_number: string | null
          account_type: string
          account_type_detail: string | null
          bank_code: string | null
          bank_name: string | null
          branch_number: string | null
          created_at: string | null
          holder_document: string
          holder_document_type: string
          holder_name: string
          id: string
          is_default: boolean | null
          is_verified: boolean | null
          metadata: Json | null
          pix_key: string | null
          pix_key_type: string | null
          updated_at: string | null
          user_id: string
          verification_notes: string | null
          verification_status: string | null
          verified_at: string | null
        }
        Insert: {
          account_digit?: string | null
          account_number?: string | null
          account_type: string
          account_type_detail?: string | null
          bank_code?: string | null
          bank_name?: string | null
          branch_number?: string | null
          created_at?: string | null
          holder_document: string
          holder_document_type: string
          holder_name: string
          id?: string
          is_default?: boolean | null
          is_verified?: boolean | null
          metadata?: Json | null
          pix_key?: string | null
          pix_key_type?: string | null
          updated_at?: string | null
          user_id: string
          verification_notes?: string | null
          verification_status?: string | null
          verified_at?: string | null
        }
        Update: {
          account_digit?: string | null
          account_number?: string | null
          account_type?: string
          account_type_detail?: string | null
          bank_code?: string | null
          bank_name?: string | null
          branch_number?: string | null
          created_at?: string | null
          holder_document?: string
          holder_document_type?: string
          holder_name?: string
          id?: string
          is_default?: boolean | null
          is_verified?: boolean | null
          metadata?: Json | null
          pix_key?: string | null
          pix_key_type?: string | null
          updated_at?: string | null
          user_id?: string
          verification_notes?: string | null
          verification_status?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payout_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string | null
          description: string | null
          failed_at: string | null
          failure_reason: string | null
          fee: number | null
          gateway: string | null
          gateway_payout_id: string | null
          gateway_response: Json | null
          id: string
          metadata: Json | null
          net_amount: number
          payout_account_id: string | null
          payout_type: string | null
          processed_at: string | null
          requested_at: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          fee?: number | null
          gateway?: string | null
          gateway_payout_id?: string | null
          gateway_response?: Json | null
          id?: string
          metadata?: Json | null
          net_amount: number
          payout_account_id?: string | null
          payout_type?: string | null
          processed_at?: string | null
          requested_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          failed_at?: string | null
          failure_reason?: string | null
          fee?: number | null
          gateway?: string | null
          gateway_payout_id?: string | null
          gateway_response?: Json | null
          id?: string
          metadata?: Json | null
          net_amount?: number
          payout_account_id?: string | null
          payout_type?: string | null
          processed_at?: string | null
          requested_at?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_payout_account_id_fkey"
            columns: ["payout_account_id"]
            isOneToOne: false
            referencedRelation: "payout_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_orders: {
        Row: {
          cancellation_reason: string | null
          cancelled_at: string | null
          created_at: string | null
          customer_id: string
          delivered_at: string | null
          delivery_address: string | null
          delivery_fee: number | null
          delivery_lat: number | null
          delivery_lng: number | null
          delivery_type: string
          driver_id: string | null
          estimated_delivery_time: string | null
          id: string
          items: Json
          order_number: string
          payment_method: string | null
          payment_status: string | null
          pharmacy_id: string
          prescription_id: string | null
          special_instructions: string | null
          status: Database["public"]["Enums"]["pharmacy_order_status"]
          subtotal: number
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string | null
          customer_id: string
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_type: string
          driver_id?: string | null
          estimated_delivery_time?: string | null
          id?: string
          items?: Json
          order_number: string
          payment_method?: string | null
          payment_status?: string | null
          pharmacy_id: string
          prescription_id?: string | null
          special_instructions?: string | null
          status?: Database["public"]["Enums"]["pharmacy_order_status"]
          subtotal?: number
          total_amount?: number
          updated_at?: string | null
        }
        Update: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string | null
          customer_id?: string
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number | null
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_type?: string
          driver_id?: string | null
          estimated_delivery_time?: string | null
          id?: string
          items?: Json
          order_number?: string
          payment_method?: string | null
          payment_status?: string | null
          pharmacy_id?: string
          prescription_id?: string | null
          special_instructions?: string | null
          status?: Database["public"]["Enums"]["pharmacy_order_status"]
          subtotal?: number
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_orders_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_orders_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_orders_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "digital_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          icon_emoji: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          slug: string
          store_category_id: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          slug: string
          store_category_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          slug?: string
          store_category_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_store_category_id_fkey"
            columns: ["store_category_id"]
            isOneToOne: false
            referencedRelation: "store_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_comparisons: {
        Row: {
          created_at: string | null
          id: string
          name: string | null
          product_ids: string[]
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name?: string | null
          product_ids: string[]
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string | null
          product_ids?: string[]
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_comparisons_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_favorites: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          product_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          comment: string | null
          cons: string[] | null
          created_at: string | null
          customer_id: string
          helpful_count: number | null
          id: string
          images: string[] | null
          is_approved: boolean | null
          is_featured: boolean | null
          is_verified_purchase: boolean | null
          not_helpful_count: number | null
          order_id: string | null
          product_id: string
          pros: string[] | null
          rating: number
          seller_responded_at: string | null
          seller_response: string | null
          title: string | null
          updated_at: string | null
          video_url: string | null
        }
        Insert: {
          comment?: string | null
          cons?: string[] | null
          created_at?: string | null
          customer_id: string
          helpful_count?: number | null
          id?: string
          images?: string[] | null
          is_approved?: boolean | null
          is_featured?: boolean | null
          is_verified_purchase?: boolean | null
          not_helpful_count?: number | null
          order_id?: string | null
          product_id: string
          pros?: string[] | null
          rating: number
          seller_responded_at?: string | null
          seller_response?: string | null
          title?: string | null
          updated_at?: string | null
          video_url?: string | null
        }
        Update: {
          comment?: string | null
          cons?: string[] | null
          created_at?: string | null
          customer_id?: string
          helpful_count?: number | null
          id?: string
          images?: string[] | null
          is_approved?: boolean | null
          is_featured?: boolean | null
          is_verified_purchase?: boolean | null
          not_helpful_count?: number | null
          order_id?: string | null
          product_id?: string
          pros?: string[] | null
          rating?: number
          seller_responded_at?: string | null
          seller_response?: string | null
          title?: string | null
          updated_at?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variations: {
        Row: {
          attributes: Json
          barcode: string | null
          compare_at_price: number | null
          created_at: string | null
          id: string
          image_url: string | null
          is_available: boolean | null
          name: string
          price: number | null
          product_id: string
          sku: string
          stock: number | null
          weight_kg: number | null
        }
        Insert: {
          attributes: Json
          barcode?: string | null
          compare_at_price?: number | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          name: string
          price?: number | null
          product_id: string
          sku: string
          stock?: number | null
          weight_kg?: number | null
        }
        Update: {
          attributes?: Json
          barcode?: string | null
          compare_at_price?: number | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          name?: string
          price?: number | null
          product_id?: string
          sku?: string
          stock?: number | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          allergens: string[] | null
          avg_rating: number | null
          barcode: string | null
          brand: string | null
          category: string | null
          category_id: string | null
          compare_at_price: number | null
          cost_price: number | null
          created_at: string | null
          depth_cm: number | null
          description: string | null
          discount_percentage: number | null
          expiry_date: string | null
          has_variations: boolean | null
          has_warranty: boolean | null
          height_cm: number | null
          highlights: string[] | null
          id: string
          image_url: string | null
          images: string[] | null
          is_available: boolean | null
          max_quantity_per_order: number | null
          meta_description: string | null
          meta_title: string | null
          min_stock_alert: number | null
          name: string
          nutritional_info: Json | null
          price: number
          requires_prescription: boolean | null
          service_type: Database["public"]["Enums"]["service_type"]
          sku: string | null
          slug: string | null
          specifications: Json | null
          stock: number | null
          stock_status: string | null
          storage_instructions: string | null
          store_id: string
          total_reviews: number | null
          total_sales: number | null
          updated_at: string | null
          variation_options: Json | null
          video_url: string | null
          warranty_description: string | null
          warranty_months: number | null
          weight_kg: number | null
          whats_in_box: string[] | null
          width_cm: number | null
        }
        Insert: {
          allergens?: string[] | null
          avg_rating?: number | null
          barcode?: string | null
          brand?: string | null
          category?: string | null
          category_id?: string | null
          compare_at_price?: number | null
          cost_price?: number | null
          created_at?: string | null
          depth_cm?: number | null
          description?: string | null
          discount_percentage?: number | null
          expiry_date?: string | null
          has_variations?: boolean | null
          has_warranty?: boolean | null
          height_cm?: number | null
          highlights?: string[] | null
          id?: string
          image_url?: string | null
          images?: string[] | null
          is_available?: boolean | null
          max_quantity_per_order?: number | null
          meta_description?: string | null
          meta_title?: string | null
          min_stock_alert?: number | null
          name: string
          nutritional_info?: Json | null
          price: number
          requires_prescription?: boolean | null
          service_type: Database["public"]["Enums"]["service_type"]
          sku?: string | null
          slug?: string | null
          specifications?: Json | null
          stock?: number | null
          stock_status?: string | null
          storage_instructions?: string | null
          store_id: string
          total_reviews?: number | null
          total_sales?: number | null
          updated_at?: string | null
          variation_options?: Json | null
          video_url?: string | null
          warranty_description?: string | null
          warranty_months?: number | null
          weight_kg?: number | null
          whats_in_box?: string[] | null
          width_cm?: number | null
        }
        Update: {
          allergens?: string[] | null
          avg_rating?: number | null
          barcode?: string | null
          brand?: string | null
          category?: string | null
          category_id?: string | null
          compare_at_price?: number | null
          cost_price?: number | null
          created_at?: string | null
          depth_cm?: number | null
          description?: string | null
          discount_percentage?: number | null
          expiry_date?: string | null
          has_variations?: boolean | null
          has_warranty?: boolean | null
          height_cm?: number | null
          highlights?: string[] | null
          id?: string
          image_url?: string | null
          images?: string[] | null
          is_available?: boolean | null
          max_quantity_per_order?: number | null
          meta_description?: string | null
          meta_title?: string | null
          min_stock_alert?: number | null
          name?: string
          nutritional_info?: Json | null
          price?: number
          requires_prescription?: boolean | null
          service_type?: Database["public"]["Enums"]["service_type"]
          sku?: string | null
          slug?: string | null
          specifications?: Json | null
          stock?: number | null
          stock_status?: string | null
          storage_instructions?: string | null
          store_id?: string
          total_reviews?: number | null
          total_sales?: number | null
          updated_at?: string | null
          variation_options?: Json | null
          video_url?: string | null
          warranty_description?: string | null
          warranty_months?: number | null
          weight_kg?: number | null
          whats_in_box?: string[] | null
          width_cm?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          avatar_url: string | null
          certifications: Json | null
          city_id: string | null
          created_at: string | null
          email: string | null
          freight_experience_years: number | null
          full_name: string | null
          id: string
          is_active: boolean | null
          is_child_certified: boolean | null
          is_pcd_certified: boolean | null
          is_pet_certified: boolean | null
          is_vip_approved: boolean | null
          phone: string | null
          rating: number | null
          role: Database["public"]["Enums"]["user_role"] | null
          total_ratings: number | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          avatar_url?: string | null
          certifications?: Json | null
          city_id?: string | null
          created_at?: string | null
          email?: string | null
          freight_experience_years?: number | null
          full_name?: string | null
          id: string
          is_active?: boolean | null
          is_child_certified?: boolean | null
          is_pcd_certified?: boolean | null
          is_pet_certified?: boolean | null
          is_vip_approved?: boolean | null
          phone?: string | null
          rating?: number | null
          role?: Database["public"]["Enums"]["user_role"] | null
          total_ratings?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          avatar_url?: string | null
          certifications?: Json | null
          city_id?: string | null
          created_at?: string | null
          email?: string | null
          freight_experience_years?: number | null
          full_name?: string | null
          id?: string
          is_active?: boolean | null
          is_child_certified?: boolean | null
          is_pcd_certified?: boolean | null
          is_pet_certified?: boolean | null
          is_vip_approved?: boolean | null
          phone?: string | null
          rating?: number | null
          role?: Database["public"]["Enums"]["user_role"] | null
          total_ratings?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      properties: {
        Row: {
          accepted_guarantees:
            | Database["public"]["Enums"]["guarantee_type"][]
            | null
          accepts_pets: boolean | null
          address: string
          agency_id: string | null
          amenities: string[] | null
          area_sqm: number | null
          available_from: string | null
          bathrooms: number | null
          bedrooms: number | null
          broker_id: string | null
          built_area_sqm: number | null
          city_id: string
          condominium_amenities: string[] | null
          condominium_fee: number | null
          condominium_name: string | null
          created_at: string | null
          deed_number: string | null
          description: string | null
          energy_bill_avg: number | null
          entry_requirements: string | null
          favorites_count: number | null
          floor_number: number | null
          floor_plan_url: string | null
          furniture_description: string | null
          garage_spaces: number | null
          gas_bill_avg: number | null
          highlights: string[] | null
          id: string
          image_urls: string[] | null
          iptu_annual: number | null
          iptu_monthly: number | null
          is_available: boolean | null
          is_featured: boolean | null
          is_for_daily_rent: boolean | null
          is_for_rent: boolean | null
          is_for_sale: boolean | null
          is_furnished: boolean | null
          is_immediately_available: boolean | null
          is_in_condominium: boolean | null
          latitude: number | null
          longitude: number | null
          max_daily_stay: number | null
          min_daily_stay: number | null
          minimum_credit_score: number | null
          minimum_income_multiplier: number | null
          nearby_points_of_interest: string[] | null
          neighborhood: string | null
          owner_id: string
          pet_deposit: number | null
          pet_policy: string | null
          property_type: Database["public"]["Enums"]["property_type"]
          registration_number: string | null
          rent_price_daily: number | null
          rent_price_monthly: number | null
          required_documents: string[] | null
          restrictions: string[] | null
          sale_price: number | null
          title: string
          total_area_sqm: number | null
          total_floors: number | null
          updated_at: string | null
          video_url: string | null
          views_count: number | null
          virtual_tour_url: string | null
          water_bill_avg: number | null
          year_built: number | null
          zip_code: string | null
        }
        Insert: {
          accepted_guarantees?:
            | Database["public"]["Enums"]["guarantee_type"][]
            | null
          accepts_pets?: boolean | null
          address: string
          agency_id?: string | null
          amenities?: string[] | null
          area_sqm?: number | null
          available_from?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          broker_id?: string | null
          built_area_sqm?: number | null
          city_id: string
          condominium_amenities?: string[] | null
          condominium_fee?: number | null
          condominium_name?: string | null
          created_at?: string | null
          deed_number?: string | null
          description?: string | null
          energy_bill_avg?: number | null
          entry_requirements?: string | null
          favorites_count?: number | null
          floor_number?: number | null
          floor_plan_url?: string | null
          furniture_description?: string | null
          garage_spaces?: number | null
          gas_bill_avg?: number | null
          highlights?: string[] | null
          id?: string
          image_urls?: string[] | null
          iptu_annual?: number | null
          iptu_monthly?: number | null
          is_available?: boolean | null
          is_featured?: boolean | null
          is_for_daily_rent?: boolean | null
          is_for_rent?: boolean | null
          is_for_sale?: boolean | null
          is_furnished?: boolean | null
          is_immediately_available?: boolean | null
          is_in_condominium?: boolean | null
          latitude?: number | null
          longitude?: number | null
          max_daily_stay?: number | null
          min_daily_stay?: number | null
          minimum_credit_score?: number | null
          minimum_income_multiplier?: number | null
          nearby_points_of_interest?: string[] | null
          neighborhood?: string | null
          owner_id: string
          pet_deposit?: number | null
          pet_policy?: string | null
          property_type: Database["public"]["Enums"]["property_type"]
          registration_number?: string | null
          rent_price_daily?: number | null
          rent_price_monthly?: number | null
          required_documents?: string[] | null
          restrictions?: string[] | null
          sale_price?: number | null
          title: string
          total_area_sqm?: number | null
          total_floors?: number | null
          updated_at?: string | null
          video_url?: string | null
          views_count?: number | null
          virtual_tour_url?: string | null
          water_bill_avg?: number | null
          year_built?: number | null
          zip_code?: string | null
        }
        Update: {
          accepted_guarantees?:
            | Database["public"]["Enums"]["guarantee_type"][]
            | null
          accepts_pets?: boolean | null
          address?: string
          agency_id?: string | null
          amenities?: string[] | null
          area_sqm?: number | null
          available_from?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          broker_id?: string | null
          built_area_sqm?: number | null
          city_id?: string
          condominium_amenities?: string[] | null
          condominium_fee?: number | null
          condominium_name?: string | null
          created_at?: string | null
          deed_number?: string | null
          description?: string | null
          energy_bill_avg?: number | null
          entry_requirements?: string | null
          favorites_count?: number | null
          floor_number?: number | null
          floor_plan_url?: string | null
          furniture_description?: string | null
          garage_spaces?: number | null
          gas_bill_avg?: number | null
          highlights?: string[] | null
          id?: string
          image_urls?: string[] | null
          iptu_annual?: number | null
          iptu_monthly?: number | null
          is_available?: boolean | null
          is_featured?: boolean | null
          is_for_daily_rent?: boolean | null
          is_for_rent?: boolean | null
          is_for_sale?: boolean | null
          is_furnished?: boolean | null
          is_immediately_available?: boolean | null
          is_in_condominium?: boolean | null
          latitude?: number | null
          longitude?: number | null
          max_daily_stay?: number | null
          min_daily_stay?: number | null
          minimum_credit_score?: number | null
          minimum_income_multiplier?: number | null
          nearby_points_of_interest?: string[] | null
          neighborhood?: string | null
          owner_id?: string
          pet_deposit?: number | null
          pet_policy?: string | null
          property_type?: Database["public"]["Enums"]["property_type"]
          registration_number?: string | null
          rent_price_daily?: number | null
          rent_price_monthly?: number | null
          required_documents?: string[] | null
          restrictions?: string[] | null
          sale_price?: number | null
          title?: string
          total_area_sqm?: number | null
          total_floors?: number | null
          updated_at?: string | null
          video_url?: string | null
          views_count?: number | null
          virtual_tour_url?: string | null
          water_bill_avg?: number | null
          year_built?: number | null
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "real_estate_agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_broker_id_fkey"
            columns: ["broker_id"]
            isOneToOne: false
            referencedRelation: "real_estate_brokers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      property_favorites: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          property_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          property_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          property_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_favorites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      property_proposals: {
        Row: {
          accepted_at: string | null
          additional_documents: string[] | null
          broker_id: string | null
          counter_offer_amount: number | null
          created_at: string | null
          credit_report_url: string | null
          down_payment: number | null
          expires_at: string | null
          financing_percentage: number | null
          guarantee_type: Database["public"]["Enums"]["guarantee_type"] | null
          guarantor_cpf: string | null
          guarantor_income: number | null
          guarantor_name: string | null
          id: string
          identity_document_url: string | null
          message: string | null
          offered_amount: number
          original_amount: number
          owner_response: string | null
          payment_method: string | null
          proof_of_income_url: string | null
          property_id: string
          proposal_type: string
          proposer_id: string
          rejected_at: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          accepted_at?: string | null
          additional_documents?: string[] | null
          broker_id?: string | null
          counter_offer_amount?: number | null
          created_at?: string | null
          credit_report_url?: string | null
          down_payment?: number | null
          expires_at?: string | null
          financing_percentage?: number | null
          guarantee_type?: Database["public"]["Enums"]["guarantee_type"] | null
          guarantor_cpf?: string | null
          guarantor_income?: number | null
          guarantor_name?: string | null
          id?: string
          identity_document_url?: string | null
          message?: string | null
          offered_amount: number
          original_amount: number
          owner_response?: string | null
          payment_method?: string | null
          proof_of_income_url?: string | null
          property_id: string
          proposal_type: string
          proposer_id: string
          rejected_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          additional_documents?: string[] | null
          broker_id?: string | null
          counter_offer_amount?: number | null
          created_at?: string | null
          credit_report_url?: string | null
          down_payment?: number | null
          expires_at?: string | null
          financing_percentage?: number | null
          guarantee_type?: Database["public"]["Enums"]["guarantee_type"] | null
          guarantor_cpf?: string | null
          guarantor_income?: number | null
          guarantor_name?: string | null
          id?: string
          identity_document_url?: string | null
          message?: string | null
          offered_amount?: number
          original_amount?: number
          owner_response?: string | null
          payment_method?: string | null
          proof_of_income_url?: string | null
          property_id?: string
          proposal_type?: string
          proposer_id?: string
          rejected_at?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_proposals_broker_id_fkey"
            columns: ["broker_id"]
            isOneToOne: false
            referencedRelation: "real_estate_brokers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_proposals_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_proposals_proposer_id_fkey"
            columns: ["proposer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      property_visits: {
        Row: {
          broker_id: string | null
          confirmation_sent_at: string | null
          created_at: string | null
          duration_minutes: number | null
          id: string
          is_interested: boolean | null
          property_id: string
          reminder_sent_at: string | null
          scheduled_date: string
          scheduled_time: string
          status: string | null
          updated_at: string | null
          visited_at: string | null
          visitor_email: string | null
          visitor_feedback: string | null
          visitor_id: string
          visitor_name: string
          visitor_notes: string | null
          visitor_phone: string
          visitor_rating: number | null
        }
        Insert: {
          broker_id?: string | null
          confirmation_sent_at?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          is_interested?: boolean | null
          property_id: string
          reminder_sent_at?: string | null
          scheduled_date: string
          scheduled_time: string
          status?: string | null
          updated_at?: string | null
          visited_at?: string | null
          visitor_email?: string | null
          visitor_feedback?: string | null
          visitor_id: string
          visitor_name: string
          visitor_notes?: string | null
          visitor_phone: string
          visitor_rating?: number | null
        }
        Update: {
          broker_id?: string | null
          confirmation_sent_at?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          is_interested?: boolean | null
          property_id?: string
          reminder_sent_at?: string | null
          scheduled_date?: string
          scheduled_time?: string
          status?: string | null
          updated_at?: string | null
          visited_at?: string | null
          visitor_email?: string | null
          visitor_feedback?: string | null
          visitor_id?: string
          visitor_name?: string
          visitor_notes?: string | null
          visitor_phone?: string
          visitor_rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "property_visits_broker_id_fkey"
            columns: ["broker_id"]
            isOneToOne: false
            referencedRelation: "real_estate_brokers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_visits_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_visits_visitor_id_fkey"
            columns: ["visitor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_certifications: {
        Row: {
          certification_name: string
          certification_type: string
          created_at: string | null
          document_number: string | null
          document_url: string | null
          expiry_date: string | null
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          issue_date: string | null
          issuing_authority: string | null
          provider_id: string
          verification_notes: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          certification_name: string
          certification_type: string
          created_at?: string | null
          document_number?: string | null
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          issue_date?: string | null
          issuing_authority?: string | null
          provider_id: string
          verification_notes?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          certification_name?: string
          certification_type?: string
          created_at?: string | null
          document_number?: string | null
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          issue_date?: string | null
          issuing_authority?: string | null
          provider_id?: string
          verification_notes?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_certifications_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_certifications_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      real_estate_agencies: {
        Row: {
          address: string | null
          banner_url: string | null
          city_id: string
          cnpj: string | null
          created_at: string | null
          creci_company: string | null
          description: string | null
          email: string | null
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          name: string
          owner_id: string
          phone: string | null
          rating: number | null
          total_properties: number | null
          updated_at: string | null
          website: string | null
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          banner_url?: string | null
          city_id: string
          cnpj?: string | null
          created_at?: string | null
          creci_company?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          owner_id: string
          phone?: string | null
          rating?: number | null
          total_properties?: number | null
          updated_at?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          banner_url?: string | null
          city_id?: string
          cnpj?: string | null
          created_at?: string | null
          creci_company?: string | null
          description?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          owner_id?: string
          phone?: string | null
          rating?: number | null
          total_properties?: number | null
          updated_at?: string | null
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "real_estate_agencies_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "real_estate_agencies_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      real_estate_brokers: {
        Row: {
          agency_id: string | null
          bio: string | null
          cpf: string | null
          created_at: string | null
          creci: string
          creci_state: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean | null
          is_available: boolean | null
          is_verified: boolean | null
          phone: string | null
          photo_url: string | null
          profile_id: string
          specialties: string[] | null
          total_rentals: number | null
          total_sales: number | null
          trust_score: number | null
          updated_at: string | null
          verification_source: string | null
          verified_at: string | null
          verified_by: string | null
          whatsapp: string | null
        }
        Insert: {
          agency_id?: string | null
          bio?: string | null
          cpf?: string | null
          created_at?: string | null
          creci: string
          creci_state: string
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean | null
          is_available?: boolean | null
          is_verified?: boolean | null
          phone?: string | null
          photo_url?: string | null
          profile_id: string
          specialties?: string[] | null
          total_rentals?: number | null
          total_sales?: number | null
          trust_score?: number | null
          updated_at?: string | null
          verification_source?: string | null
          verified_at?: string | null
          verified_by?: string | null
          whatsapp?: string | null
        }
        Update: {
          agency_id?: string | null
          bio?: string | null
          cpf?: string | null
          created_at?: string | null
          creci?: string
          creci_state?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean | null
          is_available?: boolean | null
          is_verified?: boolean | null
          phone?: string | null
          photo_url?: string | null
          profile_id?: string
          specialties?: string[] | null
          total_rentals?: number | null
          total_sales?: number | null
          trust_score?: number | null
          updated_at?: string | null
          verification_source?: string | null
          verified_at?: string | null
          verified_by?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "real_estate_brokers_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "real_estate_agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "real_estate_brokers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "real_estate_brokers_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          address: string
          banner_url: string | null
          category: string | null
          city_id: string
          created_at: string | null
          delivery_fee: number | null
          delivery_time: string | null
          delivery_time_max: number | null
          delivery_time_min: number | null
          description: string | null
          email: string | null
          estimated_delivery_time: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_open: boolean | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          minimum_order: number | null
          name: string
          opening_hours: Json | null
          owner_id: string
          phone: string | null
          rating: number | null
          rating_count: number | null
          slug: string | null
          status: string | null
          total_reviews: number | null
        }
        Insert: {
          address: string
          banner_url?: string | null
          category?: string | null
          city_id: string
          created_at?: string | null
          delivery_fee?: number | null
          delivery_time?: string | null
          delivery_time_max?: number | null
          delivery_time_min?: number | null
          description?: string | null
          email?: string | null
          estimated_delivery_time?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_open?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          minimum_order?: number | null
          name: string
          opening_hours?: Json | null
          owner_id: string
          phone?: string | null
          rating?: number | null
          rating_count?: number | null
          slug?: string | null
          status?: string | null
          total_reviews?: number | null
        }
        Update: {
          address?: string
          banner_url?: string | null
          category?: string | null
          city_id?: string
          created_at?: string | null
          delivery_fee?: number | null
          delivery_time?: string | null
          delivery_time_max?: number | null
          delivery_time_min?: number | null
          description?: string | null
          email?: string | null
          estimated_delivery_time?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_open?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          minimum_order?: number | null
          name?: string
          opening_hours?: Json | null
          owner_id?: string
          phone?: string | null
          rating?: number | null
          rating_count?: number | null
          slug?: string | null
          status?: string | null
          total_reviews?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "restaurants_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          order_id: string | null
          rating: number
          restaurant_id: string | null
          reviewee_id: string | null
          reviewer_id: string
          ride_id: string | null
          service_booking_id: string | null
          store_id: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          order_id?: string | null
          rating: number
          restaurant_id?: string | null
          reviewee_id?: string | null
          reviewer_id: string
          ride_id?: string | null
          service_booking_id?: string | null
          store_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          order_id?: string | null
          rating?: number
          restaurant_id?: string | null
          reviewee_id?: string | null
          reviewer_id?: string
          ride_id?: string | null
          service_booking_id?: string | null
          store_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_service_booking_id_fkey"
            columns: ["service_booking_id"]
            isOneToOne: false
            referencedRelation: "service_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_special_requirements: {
        Row: {
          additional_fee: number | null
          car_seat_type: string | null
          carrier_rental: boolean | null
          child_age: number | null
          child_height: number | null
          child_weight: number | null
          created_at: string | null
          disability_type: string | null
          equipment_needed: string | null
          guardian_contact: string | null
          has_carrier: boolean | null
          high_risk: boolean | null
          id: string
          mobility_issues: boolean | null
          needs_assistance: boolean | null
          needs_car_seat: boolean | null
          needs_extra_time: boolean | null
          needs_wheelchair_access: boolean | null
          pet_size: string | null
          pet_temperament: string | null
          pet_type: string | null
          pet_weight: number | null
          pregnancy_weeks: number | null
          privacy_level: string | null
          requirement_type: Database["public"]["Enums"]["special_requirement_type"]
          ride_id: string
          security_needed: boolean | null
          special_notes: string | null
        }
        Insert: {
          additional_fee?: number | null
          car_seat_type?: string | null
          carrier_rental?: boolean | null
          child_age?: number | null
          child_height?: number | null
          child_weight?: number | null
          created_at?: string | null
          disability_type?: string | null
          equipment_needed?: string | null
          guardian_contact?: string | null
          has_carrier?: boolean | null
          high_risk?: boolean | null
          id?: string
          mobility_issues?: boolean | null
          needs_assistance?: boolean | null
          needs_car_seat?: boolean | null
          needs_extra_time?: boolean | null
          needs_wheelchair_access?: boolean | null
          pet_size?: string | null
          pet_temperament?: string | null
          pet_type?: string | null
          pet_weight?: number | null
          pregnancy_weeks?: number | null
          privacy_level?: string | null
          requirement_type: Database["public"]["Enums"]["special_requirement_type"]
          ride_id: string
          security_needed?: boolean | null
          special_notes?: string | null
        }
        Update: {
          additional_fee?: number | null
          car_seat_type?: string | null
          carrier_rental?: boolean | null
          child_age?: number | null
          child_height?: number | null
          child_weight?: number | null
          created_at?: string | null
          disability_type?: string | null
          equipment_needed?: string | null
          guardian_contact?: string | null
          has_carrier?: boolean | null
          high_risk?: boolean | null
          id?: string
          mobility_issues?: boolean | null
          needs_assistance?: boolean | null
          needs_car_seat?: boolean | null
          needs_extra_time?: boolean | null
          needs_wheelchair_access?: boolean | null
          pet_size?: string | null
          pet_temperament?: string | null
          pet_type?: string | null
          pet_weight?: number | null
          pregnancy_weeks?: number | null
          privacy_level?: string | null
          requirement_type?: Database["public"]["Enums"]["special_requirement_type"]
          ride_id?: string
          security_needed?: boolean | null
          special_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ride_special_requirements_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_vehicle_categories: {
        Row: {
          base_price: number
          created_at: string | null
          description: string | null
          display_name: string
          display_order: number | null
          icon_emoji: string | null
          id: string
          is_active: boolean | null
          minimum_fare: number
          name: string
          price_per_km: number
          price_per_minute: number
          speed_factor: number | null
          surge_multiplier: number | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
        }
        Insert: {
          base_price?: number
          created_at?: string | null
          description?: string | null
          display_name: string
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          minimum_fare?: number
          name: string
          price_per_km?: number
          price_per_minute?: number
          speed_factor?: number | null
          surge_multiplier?: number | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
        }
        Update: {
          base_price?: number
          created_at?: string | null
          description?: string | null
          display_name?: string
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          minimum_fare?: number
          name?: string
          price_per_km?: number
          price_per_minute?: number
          speed_factor?: number | null
          surge_multiplier?: number | null
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
        }
        Relationships: []
      }
      rides: {
        Row: {
          accepted_at: string | null
          city_id: string
          completed_at: string | null
          created_at: string | null
          customer_id: string
          driver_id: string | null
          dropoff_address: string
          dropoff_latitude: number | null
          dropoff_longitude: number | null
          estimated_distance: number | null
          estimated_duration: number | null
          estimated_price: number | null
          final_price: number | null
          id: string
          notes: string | null
          payment_method: string | null
          pickup_address: string
          pickup_latitude: number | null
          pickup_longitude: number | null
          ride_category_id: string | null
          status: Database["public"]["Enums"]["ride_status"] | null
          vehicle_id: string | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
        }
        Insert: {
          accepted_at?: string | null
          city_id: string
          completed_at?: string | null
          created_at?: string | null
          customer_id: string
          driver_id?: string | null
          dropoff_address: string
          dropoff_latitude?: number | null
          dropoff_longitude?: number | null
          estimated_distance?: number | null
          estimated_duration?: number | null
          estimated_price?: number | null
          final_price?: number | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          pickup_address: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          ride_category_id?: string | null
          status?: Database["public"]["Enums"]["ride_status"] | null
          vehicle_id?: string | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
        }
        Update: {
          accepted_at?: string | null
          city_id?: string
          completed_at?: string | null
          created_at?: string | null
          customer_id?: string
          driver_id?: string | null
          dropoff_address?: string
          dropoff_latitude?: number | null
          dropoff_longitude?: number | null
          estimated_distance?: number | null
          estimated_duration?: number | null
          estimated_price?: number | null
          final_price?: number | null
          id?: string
          notes?: string | null
          payment_method?: string | null
          pickup_address?: string
          pickup_latitude?: number | null
          pickup_longitude?: number | null
          ride_category_id?: string | null
          status?: Database["public"]["Enums"]["ride_status"] | null
          vehicle_id?: string | null
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
        }
        Relationships: [
          {
            foreignKeyName: "rides_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_ride_category_id_fkey"
            columns: ["ride_category_id"]
            isOneToOne: false
            referencedRelation: "ride_vehicle_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rides_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_bookings: {
        Row: {
          accepted_at: string | null
          additional_info: Json | null
          address: string
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          city_id: string
          completed_at: string | null
          completion_notes: string | null
          completion_photos: string[] | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string | null
          customer_id: string
          description: string
          estimated_duration: number | null
          estimated_price: number | null
          final_price: number | null
          flexible_schedule: boolean | null
          id: string
          images: string[] | null
          payment_method: string | null
          preferred_date: string | null
          preferred_time_end: string | null
          preferred_time_start: string | null
          provider_id: string
          quote_amount: number | null
          quote_details: string | null
          quote_requested: boolean | null
          scheduled_date: string
          service_category: string
          service_pricing_id: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["order_status"] | null
          subcategory_id: string | null
          updated_at: string | null
          urgency_level: string | null
          warranty_until: string | null
        }
        Insert: {
          accepted_at?: string | null
          additional_info?: Json | null
          address: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          city_id: string
          completed_at?: string | null
          completion_notes?: string | null
          completion_photos?: string[] | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          customer_id: string
          description: string
          estimated_duration?: number | null
          estimated_price?: number | null
          final_price?: number | null
          flexible_schedule?: boolean | null
          id?: string
          images?: string[] | null
          payment_method?: string | null
          preferred_date?: string | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          provider_id: string
          quote_amount?: number | null
          quote_details?: string | null
          quote_requested?: boolean | null
          scheduled_date: string
          service_category: string
          service_pricing_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          subcategory_id?: string | null
          updated_at?: string | null
          urgency_level?: string | null
          warranty_until?: string | null
        }
        Update: {
          accepted_at?: string | null
          additional_info?: Json | null
          address?: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          city_id?: string
          completed_at?: string | null
          completion_notes?: string | null
          completion_photos?: string[] | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          customer_id?: string
          description?: string
          estimated_duration?: number | null
          estimated_price?: number | null
          final_price?: number | null
          flexible_schedule?: boolean | null
          id?: string
          images?: string[] | null
          payment_method?: string | null
          preferred_date?: string | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          provider_id?: string
          quote_amount?: number | null
          quote_details?: string | null
          quote_requested?: boolean | null
          scheduled_date?: string
          service_category?: string
          service_pricing_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["order_status"] | null
          subcategory_id?: string | null
          updated_at?: string | null
          urgency_level?: string | null
          warranty_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_bookings_cancelled_by_fkey"
            columns: ["cancelled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_bookings_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_bookings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_bookings_service_pricing_id_fkey"
            columns: ["service_pricing_id"]
            isOneToOne: false
            referencedRelation: "service_pricing"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_bookings_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      service_categories: {
        Row: {
          average_price_range: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          icon_emoji: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          requires_certification: boolean | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          average_price_range?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          requires_certification?: boolean | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          average_price_range?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          requires_certification?: boolean | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      service_favorites: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          provider_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          provider_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          provider_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_favorites_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_messages: {
        Row: {
          attachments: string[] | null
          booking_id: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          is_system_message: boolean | null
          message: string
          read_at: string | null
          receiver_id: string
          sender_id: string
        }
        Insert: {
          attachments?: string[] | null
          booking_id?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          is_system_message?: boolean | null
          message: string
          read_at?: string | null
          receiver_id: string
          sender_id: string
        }
        Update: {
          attachments?: string[] | null
          booking_id?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          is_system_message?: boolean | null
          message?: string
          read_at?: string | null
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_messages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "service_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_messages_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_portfolio: {
        Row: {
          after_image: string | null
          before_image: string | null
          category_id: string | null
          client_name: string | null
          client_testimonial: string | null
          created_at: string | null
          description: string | null
          id: string
          images: string[] | null
          is_featured: boolean | null
          likes_count: number | null
          project_cost: number | null
          project_date: string | null
          project_duration: string | null
          provider_id: string
          title: string
          views_count: number | null
        }
        Insert: {
          after_image?: string | null
          before_image?: string | null
          category_id?: string | null
          client_name?: string | null
          client_testimonial?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_featured?: boolean | null
          likes_count?: number | null
          project_cost?: number | null
          project_date?: string | null
          project_duration?: string | null
          provider_id: string
          title: string
          views_count?: number | null
        }
        Update: {
          after_image?: string | null
          before_image?: string | null
          category_id?: string | null
          client_name?: string | null
          client_testimonial?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          images?: string[] | null
          is_featured?: boolean | null
          likes_count?: number | null
          project_cost?: number | null
          project_date?: string | null
          project_duration?: string | null
          provider_id?: string
          title?: string
          views_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "service_portfolio_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_portfolio_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_pricing: {
        Row: {
          base_price: number
          category_id: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          estimated_duration: string | null
          excludes: string[] | null
          id: string
          includes: string[] | null
          is_active: boolean | null
          max_price: number | null
          min_price: number | null
          provider_id: string
          service_name: string
          unit: string
          updated_at: string | null
        }
        Insert: {
          base_price: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_duration?: string | null
          excludes?: string[] | null
          id?: string
          includes?: string[] | null
          is_active?: boolean | null
          max_price?: number | null
          min_price?: number | null
          provider_id: string
          service_name: string
          unit: string
          updated_at?: string | null
        }
        Update: {
          base_price?: number
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_duration?: string | null
          excludes?: string[] | null
          id?: string
          includes?: string[] | null
          is_active?: boolean | null
          max_price?: number | null
          min_price?: number | null
          provider_id?: string
          service_name?: string
          unit?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_pricing_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_pricing_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_providers: {
        Row: {
          acceptance_rate: number | null
          accepts_emergency_calls: boolean | null
          accepts_weekend_bookings: boolean | null
          address_verified: boolean | null
          avatar_url: string | null
          background_check_date: string | null
          background_check_passed: boolean | null
          badge_count: number | null
          badges: string[] | null
          banner_url: string | null
          base_price: number | null
          bio: string | null
          business_name: string | null
          cancelled_bookings: number | null
          certifications: Json | null
          city_id: string
          completed_bookings: number | null
          completion_rate: number | null
          cpf_cnpj: string | null
          created_at: string | null
          description: string | null
          email: string | null
          emergency_surcharge: number | null
          experience_years: number | null
          guarantee_days: number | null
          has_insurance: boolean | null
          hourly_rate: number | null
          id: string
          identity_document_url: string | null
          identity_verified: boolean | null
          insurance_coverage_amount: number | null
          insurance_policy_number: string | null
          is_available: boolean | null
          is_verified: boolean | null
          joined_at: string | null
          last_active_at: string | null
          min_advance_booking_hours: number | null
          minimum_service_fee: number | null
          offers_guarantee: boolean | null
          on_time_rate: number | null
          phone: string | null
          price_per_hour: number | null
          pricing_table: Json | null
          profile_clicks: number | null
          profile_id: string
          profile_views: number | null
          rating: number | null
          response_time_minutes: number | null
          service_area_radius: number | null
          service_category: string
          specialties: string[] | null
          subcategory_id: string | null
          total_bookings: number | null
          total_reviews: number | null
          updated_at: string | null
          weekend_surcharge: number | null
          whatsapp: string | null
          working_hours: Json | null
        }
        Insert: {
          acceptance_rate?: number | null
          accepts_emergency_calls?: boolean | null
          accepts_weekend_bookings?: boolean | null
          address_verified?: boolean | null
          avatar_url?: string | null
          background_check_date?: string | null
          background_check_passed?: boolean | null
          badge_count?: number | null
          badges?: string[] | null
          banner_url?: string | null
          base_price?: number | null
          bio?: string | null
          business_name?: string | null
          cancelled_bookings?: number | null
          certifications?: Json | null
          city_id: string
          completed_bookings?: number | null
          completion_rate?: number | null
          cpf_cnpj?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          emergency_surcharge?: number | null
          experience_years?: number | null
          guarantee_days?: number | null
          has_insurance?: boolean | null
          hourly_rate?: number | null
          id?: string
          identity_document_url?: string | null
          identity_verified?: boolean | null
          insurance_coverage_amount?: number | null
          insurance_policy_number?: string | null
          is_available?: boolean | null
          is_verified?: boolean | null
          joined_at?: string | null
          last_active_at?: string | null
          min_advance_booking_hours?: number | null
          minimum_service_fee?: number | null
          offers_guarantee?: boolean | null
          on_time_rate?: number | null
          phone?: string | null
          price_per_hour?: number | null
          pricing_table?: Json | null
          profile_clicks?: number | null
          profile_id: string
          profile_views?: number | null
          rating?: number | null
          response_time_minutes?: number | null
          service_area_radius?: number | null
          service_category: string
          specialties?: string[] | null
          subcategory_id?: string | null
          total_bookings?: number | null
          total_reviews?: number | null
          updated_at?: string | null
          weekend_surcharge?: number | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Update: {
          acceptance_rate?: number | null
          accepts_emergency_calls?: boolean | null
          accepts_weekend_bookings?: boolean | null
          address_verified?: boolean | null
          avatar_url?: string | null
          background_check_date?: string | null
          background_check_passed?: boolean | null
          badge_count?: number | null
          badges?: string[] | null
          banner_url?: string | null
          base_price?: number | null
          bio?: string | null
          business_name?: string | null
          cancelled_bookings?: number | null
          certifications?: Json | null
          city_id?: string
          completed_bookings?: number | null
          completion_rate?: number | null
          cpf_cnpj?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          emergency_surcharge?: number | null
          experience_years?: number | null
          guarantee_days?: number | null
          has_insurance?: boolean | null
          hourly_rate?: number | null
          id?: string
          identity_document_url?: string | null
          identity_verified?: boolean | null
          insurance_coverage_amount?: number | null
          insurance_policy_number?: string | null
          is_available?: boolean | null
          is_verified?: boolean | null
          joined_at?: string | null
          last_active_at?: string | null
          min_advance_booking_hours?: number | null
          minimum_service_fee?: number | null
          offers_guarantee?: boolean | null
          on_time_rate?: number | null
          phone?: string | null
          price_per_hour?: number | null
          pricing_table?: Json | null
          profile_clicks?: number | null
          profile_id?: string
          profile_views?: number | null
          rating?: number | null
          response_time_minutes?: number | null
          service_area_radius?: number | null
          service_category?: string
          specialties?: string[] | null
          subcategory_id?: string | null
          total_bookings?: number | null
          total_reviews?: number | null
          updated_at?: string | null
          weekend_surcharge?: number | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "service_providers_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_providers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_providers_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      service_reviews: {
        Row: {
          booking_id: string
          comment: string | null
          communication_rating: number | null
          cons: string[] | null
          created_at: string | null
          customer_id: string
          helpful_count: number | null
          id: string
          images: string[] | null
          is_featured: boolean | null
          is_verified_booking: boolean | null
          not_helpful_count: number | null
          overall_rating: number
          professionalism_rating: number | null
          pros: string[] | null
          provider_id: string
          provider_responded_at: string | null
          provider_response: string | null
          punctuality_rating: number | null
          quality_rating: number | null
          updated_at: string | null
          value_rating: number | null
          would_hire_again: boolean | null
        }
        Insert: {
          booking_id: string
          comment?: string | null
          communication_rating?: number | null
          cons?: string[] | null
          created_at?: string | null
          customer_id: string
          helpful_count?: number | null
          id?: string
          images?: string[] | null
          is_featured?: boolean | null
          is_verified_booking?: boolean | null
          not_helpful_count?: number | null
          overall_rating: number
          professionalism_rating?: number | null
          pros?: string[] | null
          provider_id: string
          provider_responded_at?: string | null
          provider_response?: string | null
          punctuality_rating?: number | null
          quality_rating?: number | null
          updated_at?: string | null
          value_rating?: number | null
          would_hire_again?: boolean | null
        }
        Update: {
          booking_id?: string
          comment?: string | null
          communication_rating?: number | null
          cons?: string[] | null
          created_at?: string | null
          customer_id?: string
          helpful_count?: number | null
          id?: string
          images?: string[] | null
          is_featured?: boolean | null
          is_verified_booking?: boolean | null
          not_helpful_count?: number | null
          overall_rating?: number
          professionalism_rating?: number | null
          pros?: string[] | null
          provider_id?: string
          provider_responded_at?: string | null
          provider_response?: string | null
          punctuality_rating?: number | null
          quality_rating?: number | null
          updated_at?: string | null
          value_rating?: number | null
          would_hire_again?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "service_reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "service_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_reviews_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_reviews_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_methods: {
        Row: {
          available_cities: string[] | null
          base_distance_km: number | null
          calculation_method: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          estimated_days_max: number | null
          estimated_days_min: number | null
          fixed_price: number | null
          free_above_value: number | null
          id: string
          is_active: boolean | null
          name: string
          price_per_kg: number | null
          price_per_km: number | null
          store_id: string | null
          type: string
        }
        Insert: {
          available_cities?: string[] | null
          base_distance_km?: number | null
          calculation_method?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_days_max?: number | null
          estimated_days_min?: number | null
          fixed_price?: number | null
          free_above_value?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          price_per_kg?: number | null
          price_per_km?: number | null
          store_id?: string | null
          type: string
        }
        Update: {
          available_cities?: string[] | null
          base_distance_km?: number | null
          calculation_method?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_days_max?: number | null
          estimated_days_min?: number | null
          fixed_price?: number | null
          free_above_value?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          price_per_kg?: number | null
          price_per_km?: number | null
          store_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipping_methods_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_cart: {
        Row: {
          created_at: string | null
          customizations: Json | null
          id: string
          notes: string | null
          price_snapshot: number
          product_id: string
          quantity: number
          session_id: string | null
          updated_at: string | null
          user_id: string | null
          variation_id: string | null
        }
        Insert: {
          created_at?: string | null
          customizations?: Json | null
          id?: string
          notes?: string | null
          price_snapshot: number
          product_id: string
          quantity?: number
          session_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          variation_id?: string | null
        }
        Update: {
          created_at?: string | null
          customizations?: Json | null
          id?: string
          notes?: string | null
          price_snapshot?: number
          product_id?: string
          quantity?: number
          session_id?: string | null
          updated_at?: string | null
          user_id?: string | null
          variation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shopping_cart_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_cart_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_cart_variation_id_fkey"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "product_variations"
            referencedColumns: ["id"]
          },
        ]
      }
      store_categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          icon_emoji: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          slug: string
          type: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          slug: string
          type: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_emoji?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          slug?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "store_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      store_verification_documents: {
        Row: {
          created_at: string | null
          document_number: string | null
          document_type: string
          document_url: string
          expires_at: string | null
          id: string
          rejection_reason: string | null
          status: string | null
          store_id: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string | null
          document_number?: string | null
          document_type: string
          document_url: string
          expires_at?: string | null
          id?: string
          rejection_reason?: string | null
          status?: string | null
          store_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string | null
          document_number?: string | null
          document_type?: string
          document_url?: string
          expires_at?: string | null
          id?: string
          rejection_reason?: string | null
          status?: string | null
          store_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "store_verification_documents_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_verification_documents_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          accepts_returns: boolean | null
          address: string | null
          avg_rating: number | null
          badge_count: number | null
          badges: string[] | null
          banner_url: string | null
          business_name: string | null
          business_type: string | null
          category: string | null
          city_id: string
          cpf_cnpj: string | null
          created_at: string | null
          description: string | null
          email: string | null
          free_shipping_above: number | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_open: boolean | null
          is_verified: boolean | null
          latitude: number | null
          legal_name: string | null
          logo_url: string | null
          longitude: number | null
          min_order_value: number | null
          name: string
          on_time_delivery_rate: number | null
          order_acceptance_rate: number | null
          owner_id: string
          phone: string | null
          rating: number | null
          response_time_hours: number | null
          return_policy: string | null
          shipping_fee: number | null
          slug: string | null
          store_category_id: string | null
          total_products: number | null
          total_reviews: number | null
          total_sales: number | null
          updated_at: string | null
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
          warranty_info: string | null
          whatsapp: string | null
          working_hours: Json | null
        }
        Insert: {
          accepts_returns?: boolean | null
          address?: string | null
          avg_rating?: number | null
          badge_count?: number | null
          badges?: string[] | null
          banner_url?: string | null
          business_name?: string | null
          business_type?: string | null
          category?: string | null
          city_id: string
          cpf_cnpj?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          free_shipping_above?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_open?: boolean | null
          is_verified?: boolean | null
          latitude?: number | null
          legal_name?: string | null
          logo_url?: string | null
          longitude?: number | null
          min_order_value?: number | null
          name: string
          on_time_delivery_rate?: number | null
          order_acceptance_rate?: number | null
          owner_id: string
          phone?: string | null
          rating?: number | null
          response_time_hours?: number | null
          return_policy?: string | null
          shipping_fee?: number | null
          slug?: string | null
          store_category_id?: string | null
          total_products?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          updated_at?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
          warranty_info?: string | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Update: {
          accepts_returns?: boolean | null
          address?: string | null
          avg_rating?: number | null
          badge_count?: number | null
          badges?: string[] | null
          banner_url?: string | null
          business_name?: string | null
          business_type?: string | null
          category?: string | null
          city_id?: string
          cpf_cnpj?: string | null
          created_at?: string | null
          description?: string | null
          email?: string | null
          free_shipping_above?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_open?: boolean | null
          is_verified?: boolean | null
          latitude?: number | null
          legal_name?: string | null
          logo_url?: string | null
          longitude?: number | null
          min_order_value?: number | null
          name?: string
          on_time_delivery_rate?: number | null
          order_acceptance_rate?: number | null
          owner_id?: string
          phone?: string | null
          rating?: number | null
          response_time_hours?: number | null
          return_policy?: string | null
          shipping_fee?: number | null
          slug?: string | null
          store_category_id?: string | null
          total_products?: number | null
          total_reviews?: number | null
          total_sales?: number | null
          updated_at?: string | null
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
          warranty_info?: string | null
          whatsapp?: string | null
          working_hours?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "stores_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stores_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stores_store_category_id_fkey"
            columns: ["store_category_id"]
            isOneToOne: false
            referencedRelation: "store_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stores_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          city_id: string | null
          commission: number | null
          created_at: string | null
          currency: string | null
          description: string | null
          fee: number | null
          freight_id: string | null
          gateway: string | null
          gateway_transaction_id: string | null
          id: string
          metadata: Json | null
          net_amount: number | null
          order_id: string | null
          payment_method: string
          ride_id: string | null
          service_booking_id: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          amount: number
          city_id?: string | null
          commission?: number | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          fee?: number | null
          freight_id?: string | null
          gateway?: string | null
          gateway_transaction_id?: string | null
          id?: string
          metadata?: Json | null
          net_amount?: number | null
          order_id?: string | null
          payment_method: string
          ride_id?: string | null
          service_booking_id?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          city_id?: string | null
          commission?: number | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          fee?: number | null
          freight_id?: string | null
          gateway?: string | null
          gateway_transaction_id?: string | null
          id?: string
          metadata?: Json | null
          net_amount?: number | null
          order_id?: string | null
          payment_method?: string
          ride_id?: string | null
          service_booking_id?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_freight_id_fkey"
            columns: ["freight_id"]
            isOneToOne: false
            referencedRelation: "freight_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_service_booking_id_fkey"
            columns: ["service_booking_id"]
            isOneToOne: false
            referencedRelation: "service_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_brands: {
        Row: {
          country: string | null
          created_at: string | null
          fipe_code: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          slug: string
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
        }
        Insert: {
          country?: string | null
          created_at?: string | null
          fipe_code?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          slug: string
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
        }
        Update: {
          country?: string | null
          created_at?: string | null
          fipe_code?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          slug?: string
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
        }
        Relationships: []
      }
      vehicle_comparisons: {
        Row: {
          created_at: string | null
          id: string
          name: string | null
          user_id: string | null
          vehicle_ids: string[]
        }
        Insert: {
          created_at?: string | null
          id?: string
          name?: string | null
          user_id?: string | null
          vehicle_ids: string[]
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string | null
          user_id?: string | null
          vehicle_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_comparisons_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_favorites: {
        Row: {
          created_at: string | null
          id: string
          listing_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          listing_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          listing_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_favorites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "vehicle_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_history: {
        Row: {
          cost: number | null
          created_at: string | null
          description: string
          documents: string[] | null
          event_date: string
          event_type: string
          id: string
          is_verified: boolean | null
          listing_id: string | null
          mileage_at_event: number | null
        }
        Insert: {
          cost?: number | null
          created_at?: string | null
          description: string
          documents?: string[] | null
          event_date: string
          event_type: string
          id?: string
          is_verified?: boolean | null
          listing_id?: string | null
          mileage_at_event?: number | null
        }
        Update: {
          cost?: number | null
          created_at?: string | null
          description?: string
          documents?: string[] | null
          event_date?: string
          event_type?: string
          id?: string
          is_verified?: boolean | null
          listing_id?: string | null
          mileage_at_event?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_history_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "vehicle_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_inspections: {
        Row: {
          bodywork_rating: number | null
          created_at: string | null
          documentation_rating: number | null
          id: string
          inspection_date: string | null
          inspector_id: string | null
          inspector_notes: string | null
          interior_rating: number | null
          is_approved: boolean | null
          listing_id: string | null
          mechanical_rating: number | null
          overall_rating: number | null
          pdf_url: string | null
          photos: string[] | null
        }
        Insert: {
          bodywork_rating?: number | null
          created_at?: string | null
          documentation_rating?: number | null
          id?: string
          inspection_date?: string | null
          inspector_id?: string | null
          inspector_notes?: string | null
          interior_rating?: number | null
          is_approved?: boolean | null
          listing_id?: string | null
          mechanical_rating?: number | null
          overall_rating?: number | null
          pdf_url?: string | null
          photos?: string[] | null
        }
        Update: {
          bodywork_rating?: number | null
          created_at?: string | null
          documentation_rating?: number | null
          id?: string
          inspection_date?: string | null
          inspector_id?: string | null
          inspector_notes?: string | null
          interior_rating?: number | null
          is_approved?: boolean | null
          listing_id?: string | null
          mechanical_rating?: number | null
          overall_rating?: number | null
          pdf_url?: string | null
          photos?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_inspections_inspector_id_fkey"
            columns: ["inspector_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_inspections_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "vehicle_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_listings: {
        Row: {
          accepts_trade_in: boolean | null
          brand_id: string | null
          city: string | null
          color: string | null
          created_at: string | null
          daily_rent_price: number | null
          description: string | null
          doors: number | null
          features: string[] | null
          fipe_code: string | null
          fipe_difference_percent: number | null
          fipe_price: number | null
          fuel_type: string | null
          id: string
          images: string[] | null
          inspection_score: number | null
          inspection_status: string | null
          is_negotiable: boolean | null
          license_plate: string | null
          listing_type: string
          mileage: number
          model_id: string | null
          monthly_rent_price: number | null
          owner_id: string | null
          plate_end: number | null
          sale_price: number | null
          state: string | null
          status: string | null
          transmission: string | null
          updated_at: string | null
          version_id: string | null
          video_url: string | null
          views_count: number | null
          vin_code: string | null
          year_manufacture: number
          year_model: number
          zip_code: string | null
        }
        Insert: {
          accepts_trade_in?: boolean | null
          brand_id?: string | null
          city?: string | null
          color?: string | null
          created_at?: string | null
          daily_rent_price?: number | null
          description?: string | null
          doors?: number | null
          features?: string[] | null
          fipe_code?: string | null
          fipe_difference_percent?: number | null
          fipe_price?: number | null
          fuel_type?: string | null
          id?: string
          images?: string[] | null
          inspection_score?: number | null
          inspection_status?: string | null
          is_negotiable?: boolean | null
          license_plate?: string | null
          listing_type: string
          mileage: number
          model_id?: string | null
          monthly_rent_price?: number | null
          owner_id?: string | null
          plate_end?: number | null
          sale_price?: number | null
          state?: string | null
          status?: string | null
          transmission?: string | null
          updated_at?: string | null
          version_id?: string | null
          video_url?: string | null
          views_count?: number | null
          vin_code?: string | null
          year_manufacture: number
          year_model: number
          zip_code?: string | null
        }
        Update: {
          accepts_trade_in?: boolean | null
          brand_id?: string | null
          city?: string | null
          color?: string | null
          created_at?: string | null
          daily_rent_price?: number | null
          description?: string | null
          doors?: number | null
          features?: string[] | null
          fipe_code?: string | null
          fipe_difference_percent?: number | null
          fipe_price?: number | null
          fuel_type?: string | null
          id?: string
          images?: string[] | null
          inspection_score?: number | null
          inspection_status?: string | null
          is_negotiable?: boolean | null
          license_plate?: string | null
          listing_type?: string
          mileage?: number
          model_id?: string | null
          monthly_rent_price?: number | null
          owner_id?: string | null
          plate_end?: number | null
          sale_price?: number | null
          state?: string | null
          status?: string | null
          transmission?: string | null
          updated_at?: string | null
          version_id?: string | null
          video_url?: string | null
          views_count?: number | null
          vin_code?: string | null
          year_manufacture?: number
          year_model?: number
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_listings_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "vehicle_brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_listings_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_listings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_listings_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "vehicle_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_models: {
        Row: {
          brand_id: string | null
          category: string | null
          created_at: string | null
          fipe_code: string | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
        }
        Insert: {
          brand_id?: string | null
          category?: string | null
          created_at?: string | null
          fipe_code?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
        }
        Update: {
          brand_id?: string | null
          category?: string | null
          created_at?: string | null
          fipe_code?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_models_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "vehicle_brands"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_offers: {
        Row: {
          buyer_id: string | null
          counter_price: number | null
          created_at: string | null
          expires_at: string | null
          id: string
          message: string | null
          offered_price: number
          responded_at: string | null
          seller_id: string | null
          seller_response: string | null
          status: string | null
          updated_at: string | null
          vehicle_id: string | null
        }
        Insert: {
          buyer_id?: string | null
          counter_price?: number | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          message?: string | null
          offered_price: number
          responded_at?: string | null
          seller_id?: string | null
          seller_response?: string | null
          status?: string | null
          updated_at?: string | null
          vehicle_id?: string | null
        }
        Update: {
          buyer_id?: string | null
          counter_price?: number | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          message?: string | null
          offered_price?: number
          responded_at?: string | null
          seller_id?: string | null
          seller_response?: string | null
          status?: string | null
          updated_at?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_offers_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_offers_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_offers_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_rentals: {
        Row: {
          cancellation_reason: string | null
          cancelled_at: string | null
          confirmed_at: string | null
          contract_url: string | null
          created_at: string | null
          daily_rate: number
          damage_report: string | null
          delivery_fee: number | null
          deposit_amount: number | null
          deposit_paid: boolean | null
          deposit_returned: boolean | null
          end_date: string
          extra_km_fee: number | null
          final_km: number | null
          id: string
          initial_km: number | null
          insurance_fee: number | null
          km_limit_per_day: number | null
          owner_id: string | null
          payment_id: string | null
          payment_method: string | null
          payment_status: string | null
          pickup_datetime: string | null
          pickup_location: string | null
          pickup_photos: string[] | null
          renter_id: string | null
          return_datetime: string | null
          return_location: string | null
          return_photos: string[] | null
          start_date: string
          status: string | null
          subtotal: number
          total_amount: number
          total_days: number
          updated_at: string | null
          vehicle_id: string | null
        }
        Insert: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          contract_url?: string | null
          created_at?: string | null
          daily_rate: number
          damage_report?: string | null
          delivery_fee?: number | null
          deposit_amount?: number | null
          deposit_paid?: boolean | null
          deposit_returned?: boolean | null
          end_date: string
          extra_km_fee?: number | null
          final_km?: number | null
          id?: string
          initial_km?: number | null
          insurance_fee?: number | null
          km_limit_per_day?: number | null
          owner_id?: string | null
          payment_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          pickup_datetime?: string | null
          pickup_location?: string | null
          pickup_photos?: string[] | null
          renter_id?: string | null
          return_datetime?: string | null
          return_location?: string | null
          return_photos?: string[] | null
          start_date: string
          status?: string | null
          subtotal: number
          total_amount: number
          total_days: number
          updated_at?: string | null
          vehicle_id?: string | null
        }
        Update: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          confirmed_at?: string | null
          contract_url?: string | null
          created_at?: string | null
          daily_rate?: number
          damage_report?: string | null
          delivery_fee?: number | null
          deposit_amount?: number | null
          deposit_paid?: boolean | null
          deposit_returned?: boolean | null
          end_date?: string
          extra_km_fee?: number | null
          final_km?: number | null
          id?: string
          initial_km?: number | null
          insurance_fee?: number | null
          km_limit_per_day?: number | null
          owner_id?: string | null
          payment_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          pickup_datetime?: string | null
          pickup_location?: string | null
          pickup_photos?: string[] | null
          renter_id?: string | null
          return_datetime?: string | null
          return_location?: string | null
          return_photos?: string[] | null
          start_date?: string
          status?: string | null
          subtotal?: number
          total_amount?: number
          total_days?: number
          updated_at?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_rentals_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_rentals_renter_id_fkey"
            columns: ["renter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_rentals_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_test_drives: {
        Row: {
          completed_at: string | null
          confirmed_at: string | null
          created_at: string | null
          duration_minutes: number | null
          id: string
          notes: string | null
          pickup_location: string | null
          scheduled_datetime: string
          seller_id: string | null
          seller_notes: string | null
          status: string | null
          updated_at: string | null
          user_id: string | null
          vehicle_id: string | null
        }
        Insert: {
          completed_at?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          pickup_location?: string | null
          scheduled_datetime: string
          seller_id?: string | null
          seller_notes?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
          vehicle_id?: string | null
        }
        Update: {
          completed_at?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          pickup_location?: string | null
          scheduled_datetime?: string
          seller_id?: string | null
          seller_notes?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string | null
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_test_drives_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_test_drives_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_test_drives_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_versions: {
        Row: {
          created_at: string | null
          engine: string | null
          fipe_code: string | null
          fuel_type: string | null
          horsepower: number | null
          id: string
          is_active: boolean | null
          model_id: string | null
          name: string
          transmission: string | null
          year_end: number | null
          year_start: number | null
        }
        Insert: {
          created_at?: string | null
          engine?: string | null
          fipe_code?: string | null
          fuel_type?: string | null
          horsepower?: number | null
          id?: string
          is_active?: boolean | null
          model_id?: string | null
          name: string
          transmission?: string | null
          year_end?: number | null
          year_start?: number | null
        }
        Update: {
          created_at?: string | null
          engine?: string | null
          fipe_code?: string | null
          fuel_type?: string | null
          horsepower?: number | null
          id?: string
          is_active?: boolean | null
          model_id?: string | null
          name?: string
          transmission?: string | null
          year_end?: number | null
          year_start?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_versions_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          brand: string
          city_id: string | null
          color: string | null
          created_at: string | null
          has_cargo_helpers: boolean | null
          has_child_seat: boolean | null
          has_pet_equipment: boolean | null
          has_wheelchair_access: boolean | null
          id: string
          image_url: string | null
          is_available: boolean | null
          is_for_rent: boolean | null
          is_for_ride_service: boolean | null
          is_for_sale: boolean | null
          is_vip_approved: boolean | null
          license_plate: string | null
          max_cargo_volume: number | null
          max_cargo_weight: number | null
          mileage: number | null
          model: string
          owner_id: string
          rent_price_daily: number | null
          sale_price: number | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
          year: number
        }
        Insert: {
          brand: string
          city_id?: string | null
          color?: string | null
          created_at?: string | null
          has_cargo_helpers?: boolean | null
          has_child_seat?: boolean | null
          has_pet_equipment?: boolean | null
          has_wheelchair_access?: boolean | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          is_for_rent?: boolean | null
          is_for_ride_service?: boolean | null
          is_for_sale?: boolean | null
          is_vip_approved?: boolean | null
          license_plate?: string | null
          max_cargo_volume?: number | null
          max_cargo_weight?: number | null
          mileage?: number | null
          model: string
          owner_id: string
          rent_price_daily?: number | null
          sale_price?: number | null
          vehicle_type: Database["public"]["Enums"]["vehicle_type"]
          year: number
        }
        Update: {
          brand?: string
          city_id?: string | null
          color?: string | null
          created_at?: string | null
          has_cargo_helpers?: boolean | null
          has_child_seat?: boolean | null
          has_pet_equipment?: boolean | null
          has_wheelchair_access?: boolean | null
          id?: string
          image_url?: string | null
          is_available?: boolean | null
          is_for_rent?: boolean | null
          is_for_ride_service?: boolean | null
          is_for_sale?: boolean | null
          is_vip_approved?: boolean | null
          license_plate?: string | null
          max_cargo_volume?: number | null
          max_cargo_weight?: number | null
          mileage?: number | null
          model?: string
          owner_id?: string
          rent_price_daily?: number | null
          sale_price?: number | null
          vehicle_type?: Database["public"]["Enums"]["vehicle_type"]
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verified_doctors: {
        Row: {
          created_at: string | null
          crm: string
          full_name: string
          id: string
          last_prescription_date: string | null
          notes: string | null
          specialties: string[] | null
          status: string | null
          total_prescriptions: number | null
          trust_score: number | null
          uf: string
          updated_at: string | null
          verification_source: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string | null
          crm: string
          full_name: string
          id?: string
          last_prescription_date?: string | null
          notes?: string | null
          specialties?: string[] | null
          status?: string | null
          total_prescriptions?: number | null
          trust_score?: number | null
          uf: string
          updated_at?: string | null
          verification_source?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string | null
          crm?: string
          full_name?: string
          id?: string
          last_prescription_date?: string | null
          notes?: string | null
          specialties?: string[] | null
          status?: string | null
          total_prescriptions?: number | null
          trust_score?: number | null
          uf?: string
          updated_at?: string | null
          verification_source?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verified_doctors_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          balance_before: number
          created_at: string | null
          description: string | null
          id: string
          metadata: Json | null
          transaction_id: string | null
          type: string
          wallet_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          balance_before: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          transaction_id?: string | null
          type: string
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          balance_before?: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          transaction_id?: string | null
          type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number | null
          created_at: string | null
          currency: string | null
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_freight_price: {
        Args: {
          distance_km_param: number
          freight_type_param: Database["public"]["Enums"]["freight_type"]
          helpers_count_param?: number
          insurance_value_param?: number
          needs_assembly_param?: boolean
          needs_disassembly_param?: boolean
          needs_packaging_param?: boolean
          volume_m3_param: number
          weight_kg_param: number
        }
        Returns: number
      }
      calculate_provider_rating: {
        Args: { provider_uuid: string }
        Returns: number
      }
      calculate_ride_price: {
        Args: {
          category_id_param: string
          distance_km: number
          duration_minutes: number
          surge_multiplier_param?: number
        }
        Returns: number
      }
      check_verified_doctor: {
        Args: { p_crm: string; p_uf: string }
        Returns: {
          doctor_name: string
          is_verified: boolean
          specialties: string[]
          status: string
          trust_score: number
        }[]
      }
      generate_freight_number: { Args: never; Returns: string }
      increment_broker_trust: {
        Args: { p_creci: string; p_uf: string }
        Returns: undefined
      }
      increment_coupon_usage: {
        Args: { coupon_id: string }
        Returns: undefined
      }
      increment_doctor_trust: {
        Args: { p_crm: string; p_uf: string }
        Returns: undefined
      }
      increment_listing_views: {
        Args: { listing_id: string }
        Returns: undefined
      }
      validate_creci_format: {
        Args: { p_creci: string; p_uf: string }
        Returns: boolean
      }
    }
    Enums: {
      freight_status:
        | "requested"
        | "quoted"
        | "accepted"
        | "in_progress"
        | "completed"
        | "cancelled"
      freight_type:
        | "package"
        | "small_move"
        | "medium_move"
        | "large_move"
        | "furniture"
        | "appliance"
      guarantee_type:
        | "guarantor"
        | "insurance"
        | "deposit"
        | "credit_card"
        | "capitalization"
        | "advance_payment"
      medication_category:
        | "otc"
        | "simple"
        | "retention"
        | "controlled"
        | "special"
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "ready"
        | "in_delivery"
        | "delivered"
        | "cancelled"
      pharmacy_order_status:
        | "pending_prescription"
        | "pending_payment"
        | "preparing"
        | "ready_pickup"
        | "out_for_delivery"
        | "delivered"
        | "cancelled"
      prescription_status:
        | "pending"
        | "processing"
        | "awaiting_approval"
        | "approved"
        | "rejected"
        | "expired"
      property_type:
        | "house"
        | "apartment"
        | "commercial"
        | "land"
        | "condominium"
        | "guesthouse"
        | "farm"
        | "warehouse"
        | "office"
      rental_modality: "monthly" | "daily" | "seasonal"
      ride_status:
        | "requested"
        | "accepted"
        | "in_progress"
        | "completed"
        | "cancelled"
      service_type:
        | "ride_car"
        | "ride_moto"
        | "food"
        | "ecommerce"
        | "grocery"
        | "pharmacy"
        | "parcel"
        | "on_demand_service"
        | "vehicle_sale"
        | "vehicle_rent"
        | "property_sale"
        | "property_rent"
      special_requirement_type:
        | "pet"
        | "elderly"
        | "child"
        | "pcd"
        | "vip"
        | "pregnant"
        | "luggage"
      user_role:
        | "admin"
        | "city_manager"
        | "user"
        | "service_provider"
        | "pharmacist"
      vehicle_type:
        | "car"
        | "motorcycle"
        | "bicycle"
        | "scooter"
        | "van"
        | "small_truck"
        | "truck"
        | "truck_crane"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      freight_status: [
        "requested",
        "quoted",
        "accepted",
        "in_progress",
        "completed",
        "cancelled",
      ],
      freight_type: [
        "package",
        "small_move",
        "medium_move",
        "large_move",
        "furniture",
        "appliance",
      ],
      guarantee_type: [
        "guarantor",
        "insurance",
        "deposit",
        "credit_card",
        "capitalization",
        "advance_payment",
      ],
      medication_category: [
        "otc",
        "simple",
        "retention",
        "controlled",
        "special",
      ],
      order_status: [
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "in_delivery",
        "delivered",
        "cancelled",
      ],
      pharmacy_order_status: [
        "pending_prescription",
        "pending_payment",
        "preparing",
        "ready_pickup",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      prescription_status: [
        "pending",
        "processing",
        "awaiting_approval",
        "approved",
        "rejected",
        "expired",
      ],
      property_type: [
        "house",
        "apartment",
        "commercial",
        "land",
        "condominium",
        "guesthouse",
        "farm",
        "warehouse",
        "office",
      ],
      rental_modality: ["monthly", "daily", "seasonal"],
      ride_status: [
        "requested",
        "accepted",
        "in_progress",
        "completed",
        "cancelled",
      ],
      service_type: [
        "ride_car",
        "ride_moto",
        "food",
        "ecommerce",
        "grocery",
        "pharmacy",
        "parcel",
        "on_demand_service",
        "vehicle_sale",
        "vehicle_rent",
        "property_sale",
        "property_rent",
      ],
      special_requirement_type: [
        "pet",
        "elderly",
        "child",
        "pcd",
        "vip",
        "pregnant",
        "luggage",
      ],
      user_role: [
        "admin",
        "city_manager",
        "user",
        "service_provider",
        "pharmacist",
      ],
      vehicle_type: [
        "car",
        "motorcycle",
        "bicycle",
        "scooter",
        "van",
        "small_truck",
        "truck",
        "truck_crane",
      ],
    },
  },
} as const
