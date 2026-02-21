import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useToast } from "@/hooks/use-toast";

// Interface para itens de comida (Food Delivery)
export interface FoodCartItem {
  type: "food";
  id: string; // menuItemId
  name: string;
  price: number;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
  customizations?: any;
  image_url?: string;
}

// Interface para itens de farmácia
export interface PharmacyCartItem {
  type: "pharmacy";
  id: string; // medicationId
  name: string;
  price: number;
  quantity: number;
  pharmacyId: string;
  pharmacyName: string;
  requiresPrescription: boolean;
  prescriptionId?: string;
  image_url?: string;
  activeIngredient?: string;
  manufacturer?: string;
}

// Union type para suportar múltiplos tipos de carrinho
export type CartItem = FoodCartItem | PharmacyCartItem;

interface CartContextType {
  items: CartItem[];
  cartType: "food" | "pharmacy" | null;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  storeId: string | null; // restaurantId ou pharmacyId
  storeName: string | null; // restaurantName ou pharmacyName
  subtotal: number;
  totalItems: number;
  totalPrice: number;
  hasPrescriptionItems: boolean; // Se tem itens que precisam de receita
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { toast } = useToast();

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("gocart");
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }
  }, []);

  // Save cart to localStorage on change
  useEffect(() => {
    localStorage.setItem("gocart", JSON.stringify(items));
  }, [items]);

  const cartType = items.length > 0 ? items[0].type : null;
  
  const storeId = items.length > 0 
    ? (items[0].type === "food" ? items[0].restaurantId : items[0].pharmacyId)
    : null;
    
  const storeName = items.length > 0 
    ? (items[0].type === "food" ? items[0].restaurantName : items[0].pharmacyName)
    : null;

  const hasPrescriptionItems = items.some(
    item => item.type === "pharmacy" && item.requiresPrescription
  );

  const addItem = (newItem: CartItem) => {
    // Check if item is from same type
    if (cartType && cartType !== newItem.type) {
      if (confirm(`Deseja limpar o carrinho atual? Você não pode misturar tipos de pedidos.`)) {
        setItems([newItem]);
        toast({ 
          title: "Carrinho atualizado", 
          description: `Iniciado novo pedido em ${newItem.type === "food" ? newItem.restaurantName : newItem.pharmacyName}` 
        });
      }
      return;
    }

    // Check if item is from same store
    const newStoreId = newItem.type === "food" ? newItem.restaurantId : newItem.pharmacyId;
    if (storeId && storeId !== newStoreId) {
      const storeName = newItem.type === "food" ? newItem.restaurantName : newItem.pharmacyName;
      if (confirm(`Deseja limpar o carrinho atual? Você só pode pedir de um ${newItem.type === "food" ? "restaurante" : "farmácia"} por vez.`)) {
        setItems([newItem]);
        toast({ title: "Carrinho atualizado", description: `Iniciado novo pedido em ${storeName}` });
      }
      return;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id ? { ...i, quantity: i.quantity + newItem.quantity } : i
        );
      }
      return [...prev, newItem];
    });
    
    toast({ title: "Adicionado ao carrinho", description: `${newItem.quantity}x ${newItem.name}` });
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = subtotal; // Pode adicionar taxas aqui se necessário

  return (
    <CartContext.Provider
      value={{
        items,
        cartType,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        storeId,
        storeName,
        subtotal,
        totalItems,
        totalPrice,
        hasPrescriptionItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}