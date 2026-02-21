import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Medication = Database["public"]["Tables"]["medications"]["Row"];
type MedicationInsert = Database["public"]["Tables"]["medications"]["Insert"];
type DigitalPrescription = Database["public"]["Tables"]["digital_prescriptions"]["Row"];
type PrescriptionInsert = Database["public"]["Tables"]["digital_prescriptions"]["Insert"];
type PharmacyOrder = Database["public"]["Tables"]["pharmacy_orders"]["Row"];
type PharmacyOrderInsert = Database["public"]["Tables"]["pharmacy_orders"]["Insert"];

export const pharmacyService = {
  // ===== MEDICAMENTOS =====

  async searchMedications(query: string, category?: string) {
    let queryBuilder = supabase
      .from("medications")
      .select("*")
      .eq("is_available", true);

    if (query) {
      queryBuilder = queryBuilder.or(
        `name.ilike.%${query}%,active_ingredient.ilike.%${query}%,manufacturer.ilike.%${query}%`
      );
    }

    if (category) {
      queryBuilder = queryBuilder.eq("category", category as any);
    }

    const { data, error } = await queryBuilder.order("name");

    if (error) {
      console.error("Error searching medications:", error);
      return [];
    }

    return data || [];
  },

  async getMedication(id: string) {
    const { data, error } = await supabase
      .from("medications")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching medication:", error);
      return null;
    }

    return data;
  },

  async getMedicationsByCategory(category: string) {
    const { data, error } = await supabase
      .from("medications")
      .select("*")
      .eq("category", category as any)
      .eq("is_available", true)
      .order("name");

    if (error) {
      console.error("Error fetching medications by category:", error);
      return [];
    }

    return data || [];
  },

  async checkStock(medicationId: string, quantity: number) {
    const medication = await this.getMedication(medicationId);
    
    if (!medication) {
      return { available: false, stock: 0 };
    }

    return {
      available: medication.stock_quantity >= quantity,
      stock: medication.stock_quantity
    };
  },

  // ===== RECEITAS DIGITAIS =====

  async uploadPrescription(prescription: {
    imageUrl: string;
    patientName: string;
    patientCpf?: string;
    extractedText?: string;
    extractedData?: any;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    const { data, error } = await supabase
      .from("digital_prescriptions")
      .insert({
        customer_id: user.id,
        prescription_image_url: prescription.imageUrl,
        file_type: "image/jpeg",
        ocr_raw_text: prescription.extractedText,
        extracted_data: {
          ...prescription.extractedData,
          patient_name: prescription.patientName,
          patient_cpf: prescription.patientCpf
        },
        status: "pending"
      })
      .select()
      .single();

    if (error) {
      console.error("Error uploading prescription:", error);
      throw error;
    }

    return data;
  },

  async getPrescription(id: string) {
    const { data, error } = await supabase
      .from("digital_prescriptions")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching prescription:", error);
      return null;
    }

    return data;
  },

  async getUserPrescriptions(userId: string) {
    const { data, error } = await supabase
      .from("digital_prescriptions")
      .select("*")
      .eq("customer_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user prescriptions:", error);
      return [];
    }

    return data || [];
  },

  async getPendingPrescriptions(pharmacyId?: string) {
    let query = supabase
      .from("digital_prescriptions")
      .select("*")
      .eq("status", "pending");

    if (pharmacyId) {
      query = query.eq("pharmacy_id", pharmacyId);
    }

    const { data, error } = await query.order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching pending prescriptions:", error);
      return [];
    }

    return data || [];
  },

  async approvePrescription(prescriptionId: string, pharmacistId: string, notes?: string) {
    const { data, error } = await supabase
      .from("digital_prescriptions")
      .update({
        status: "approved",
        pharmacist_id: pharmacistId,
        approved_at: new Date().toISOString(),
        approval_notes: notes
      })
      .eq("id", prescriptionId)
      .select()
      .single();

    if (error) {
      console.error("Error approving prescription:", error);
      throw error;
    }

    return data;
  },

  async rejectPrescription(prescriptionId: string, pharmacistId: string, reason: string) {
    const { data, error } = await supabase
      .from("digital_prescriptions")
      .update({
        status: "rejected",
        pharmacist_id: pharmacistId,
        rejection_reason: reason
      })
      .eq("id", prescriptionId)
      .select()
      .single();

    if (error) {
      console.error("Error rejecting prescription:", error);
      throw error;
    }

    return data;
  },

  // ===== OCR E VALIDAÇÃO =====

  async extractPrescriptionData(imageUrl: string): Promise<{
    text: string;
    data: {
      doctor_name?: string;
      crm?: string;
      date?: string;
      medications?: Array<{
        name: string;
        dosage?: string;
        quantity?: string;
      }>;
      patient_name?: string;
    };
    confidence: number;
  }> {
    // Esta função será implementada no frontend usando Tesseract.js
    // Aqui apenas a interface do retorno
    return {
      text: "",
      data: {},
      confidence: 0
    };
  },

  validatePrescriptionFormat(extractedData: any): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validar campos obrigatórios
    if (!extractedData.doctor_name) {
      errors.push("Nome do médico não encontrado");
    }

    if (!extractedData.crm) {
      warnings.push("CRM não encontrado ou ilegível");
    }

    if (!extractedData.date) {
      errors.push("Data da receita não encontrada");
    } else {
      // Validar se está dentro da validade (30 dias)
      const prescriptionDate = new Date(extractedData.date);
      const today = new Date();
      const diffDays = Math.floor((today.getTime() - prescriptionDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays > 30) {
        errors.push("Receita expirada (mais de 30 dias)");
      } else if (diffDays > 25) {
        warnings.push("Receita próxima do vencimento");
      }
    }

    if (!extractedData.medications || extractedData.medications.length === 0) {
      errors.push("Nenhum medicamento identificado na receita");
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  },

  // ===== PEDIDOS =====

  async createPharmacyOrder(order: {
    items: Array<{
      medication_id: string;
      name: string;
      quantity: number;
      price: number;
    }>;
    prescriptionId?: string;
    deliveryAddress?: string;
    deliveryLat?: number;
    deliveryLng?: number;
    paymentMethod: string;
    notes?: string;
    pharmacyId: string;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error("User not authenticated");
    }

    // Calcular total
    const totalAmount = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Gerar número do pedido simples
    const orderNumber = `PH-${Date.now().toString().slice(-6)}`;

    // Criar pedido
    const { data, error } = await supabase
      .from("pharmacy_orders")
      .insert({
        order_number: orderNumber,
        customer_id: user.id,
        pharmacy_id: order.pharmacyId,
        prescription_id: order.prescriptionId,
        items: order.items as any,
        total_amount: totalAmount,
        subtotal: totalAmount,
        delivery_address: order.deliveryAddress,
        delivery_lat: order.deliveryLat,
        delivery_lng: order.deliveryLng,
        delivery_type: order.deliveryAddress ? "delivery" : "pickup",
        payment_method: order.paymentMethod,
        status: order.prescriptionId ? "pending_prescription" : "pending_payment",
        special_instructions: order.notes
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating pharmacy order:", error);
      throw error;
    }

    return data;
  },

  async getOrder(orderId: string) {
    const { data, error } = await supabase
      .from("pharmacy_orders")
      .select(`
        *,
        digital_prescriptions (*)
      `)
      .eq("id", orderId)
      .single();

    if (error) {
      console.error("Error fetching order:", error);
      return null;
    }

    return data;
  },

  async getUserOrders(userId: string) {
    const { data, error } = await supabase
      .from("pharmacy_orders")
      .select(`
        *,
        digital_prescriptions (*)
      `)
      .eq("customer_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user orders:", error);
      return [];
    }

    return data || [];
  },

  async getPendingOrders(pharmacyId?: string) {
    let query = supabase
      .from("pharmacy_orders")
      .select(`
        *,
        digital_prescriptions (*)
      `)
      .in("status", ["pending_payment", "pending_prescription", "preparing"] as any);

    if (pharmacyId) {
      query = query.eq("pharmacy_id", pharmacyId);
    }

    const { data, error } = await query.order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching pending orders:", error);
      return [];
    }

    return data || [];
  },

  async updateOrderStatus(orderId: string, status: string, notes?: string) {
    const updateData: any = { status };
    
    // Mapeamento de status da UI para o banco se necessário
    // Mas vamos assumir que passamos o status correto do ENUM
    
    // Notas não existem diretamente como campo genérico de update, talvez special_instructions?
    // Vamos ignorar notes por enquanto no update genérico

    if (status === "out_for_delivery") {
      // pickup_at não existe na tabela pharmacy_orders, talvez estimated_delivery_time?
    } else if (status === "delivered") {
      updateData.delivered_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("pharmacy_orders")
      .update(updateData)
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      console.error("Error updating order status:", error);
      throw error;
    }

    return data;
  },

  async assignDriver(orderId: string, driverId: string) {
    const { data, error } = await supabase
      .from("pharmacy_orders")
      .update({
        driver_id: driverId,
        status: "out_for_delivery"
      })
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      console.error("Error assigning driver:", error);
      throw error;
    }

    return data;
  },

  async cancelOrder(orderId: string, reason: string) {
    const { data, error } = await supabase
      .from("pharmacy_orders")
      .update({
        status: "cancelled",
        cancellation_reason: reason
      })
      .eq("id", orderId)
      .select()
      .single();

    if (error) {
      console.error("Error cancelling order:", error);
      throw error;
    }

    return data;
  },

  // ===== ESTATÍSTICAS =====

  async getPharmacyStats(pharmacyId?: string) {
    // Total de pedidos
    let ordersQuery = supabase
      .from("pharmacy_orders")
      .select("*", { count: "exact", head: true });

    if (pharmacyId) {
      ordersQuery = ordersQuery.eq("pharmacy_id", pharmacyId);
    }

    const { count: totalOrders } = await ordersQuery;

    // Pedidos pendentes
    let pendingQuery = supabase
      .from("pharmacy_orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending_payment" as any);

    if (pharmacyId) {
      pendingQuery = pendingQuery.eq("pharmacy_id", pharmacyId);
    }

    const { count: pendingOrders } = await pendingQuery;

    // Receitas pendentes
    let prescriptionsQuery = supabase
      .from("digital_prescriptions")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");

    if (pharmacyId) {
      prescriptionsQuery = prescriptionsQuery.eq("pharmacy_id", pharmacyId);
    }

    const { count: pendingPrescriptions } = await prescriptionsQuery;

    return {
      totalOrders: totalOrders || 0,
      pendingOrders: pendingOrders || 0,
      pendingPrescriptions: pendingPrescriptions || 0
    };
  }
};