import { useRouter } from "next/router";
import { useCart, FoodCartItem } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { foodService } from "@/services/foodService";
import { useState } from "react";
import { Header } from "@/components/Header";
import { supabase } from "@/integrations/supabase/client";

export default function FoodCart() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, subtotal, clearCart, cartType } = useCart();
  const { toast } = useToast();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Filtrar apenas itens de comida e garantir tipagem
  const foodItems = items.filter((item): item is FoodCartItem => item.type === "food");

  const handleCheckout = async () => {
    if (foodItems.length === 0) return;
    
    setIsCheckingOut(true);
    try {
      // Criar pedido
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Faça login",
          description: "Você precisa estar logado para finalizar o pedido.",
          variant: "destructive"
        });
        return;
      }

      const order = await foodService.createFoodOrder({
        customerId: user.id,
        restaurantId: foodItems[0].restaurantId,
        deliveryAddress: "Rua Exemplo, 123", // Em produção viria do contexto de endereço
        items: foodItems.map(item => ({
          menu_item_id: item.id,
          name: item.name,
          quantity: item.quantity,
          unit_price: item.price,
          subtotal: item.price * item.quantity,
          customizations: item.customizations
        })),
        subtotal,
        deliveryFee: 5,
        discount: 0,
        total: subtotal + 7,
        paymentMethod: "credit_card"
      });

      if (order) {
        toast({
          title: "Pedido realizado!",
          description: "Seu pedido foi enviado para o restaurante.",
        });
        clearCart();
        router.push(`/food/tracking/${order.id}`);
      }
    } catch (error) {
      console.error("Erro ao finalizar pedido:", error);
      toast({
        title: "Erro ao finalizar",
        description: "Não foi possível processar seu pedido. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (cartType === "pharmacy") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-300 mb-4" />
          <h2 className="text-xl font-bold mb-2">Você tem itens de farmácia no carrinho</h2>
          <p className="text-gray-500 mb-6">
            Para ver seus itens de farmácia, acesse o carrinho de farmácia.
          </p>
          <Button onClick={() => router.push("/pharmacy/cart")}>
            Ir para Carrinho de Farmácia
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Seu Pedido</h1>

        {foodItems.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Carrinho vazio</h2>
            <p className="text-gray-500 mb-6">
              Adicione itens deliciosos dos melhores restaurantes.
            </p>
            <Button onClick={() => router.push("/food")}>
              Explorar Restaurantes
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-4">
                <h3 className="font-semibold text-lg text-gray-800">
                  {foodItems[0]?.restaurantName}
                </h3>
                <p className="text-sm text-blue-600">Ver cardápio completo</p>
              </div>

              {foodItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="border-none shadow-sm overflow-hidden">
                    <CardContent className="p-4 flex gap-4">
                      {item.image_url && (
                        <div className="h-20 w-20 rounded-md overflow-hidden flex-shrink-0">
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-1">
                          <h3 className="font-medium text-gray-900">{item.name}</h3>
                          <span className="font-semibold">
                            R$ {(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                        
                        {item.customizations && (
                          <p className="text-sm text-gray-500 mb-3">
                            {Object.values(item.customizations).join(", ")}
                          </p>
                        )}

                        <div className="flex justify-between items-end mt-2">
                          <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 hover:bg-white rounded-md transition-colors"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-4 w-4 text-gray-600" />
                            </button>
                            <span className="text-sm font-medium w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 hover:bg-white rounded-md transition-colors"
                            >
                              <Plus className="h-4 w-4 text-gray-600" />
                            </button>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <h3 className="text-lg font-semibold mb-4">Resumo do Pedido</h3>
                
                <div className="space-y-3 text-sm border-b pb-4 mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>R$ {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Taxa de entrega</span>
                    <span>R$ 5,00</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Taxa de serviço</span>
                    <span>R$ 2,00</span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-6">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-xl text-green-600">
                    R$ {(subtotal + 7).toFixed(2)}
                  </span>
                </div>

                <Button 
                  className="w-full h-12 text-base" 
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? "Processando..." : (
                    <>
                      Confirmar Pedido
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}