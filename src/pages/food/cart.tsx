import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { ShoppingBag, Plus, Minus, Trash2, MapPin, Tag, ArrowRight, Home } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { foodService } from "@/services/foodService";
import { userService } from "@/services/userService";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export default function FoodCart() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, totalItems, totalPrice } = useCart();
  const { toast } = useToast();

  const [user, setUser] = useState<Profile | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discount, setDiscount] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(5.00);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    const profile = await userService.getCurrentProfile();
    setUser(profile);
    if (profile?.address) {
      setDeliveryAddress(profile.address);
    }
  }

  async function handleApplyCoupon() {
    if (!couponCode.trim() || !user) return;

    const restaurantId = items[0]?.restaurantId;
    const result = await foodService.validateCoupon(
      couponCode,
      user.id,
      restaurantId,
      totalPrice
    );

    if (result.valid) {
      setAppliedCoupon(result.coupon);
      setDiscount(result.discountAmount || 0);
      toast({
        title: "Cupom aplicado!",
        description: `Desconto de R$ ${(result.discountAmount || 0).toFixed(2)}`,
      });
    } else {
      toast({
        title: "Cupom inválido",
        description: result.error || "Não foi possível aplicar o cupom",
        variant: "destructive",
      });
    }
  }

  async function handleCheckout() {
    if (!user || !deliveryAddress.trim() || items.length === 0) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha o endereço de entrega",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const restaurantId = items[0].restaurantId;
      const orderData = {
        customerId: user.id,
        restaurantId,
        deliveryAddress,
        deliveryInstructions,
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          customizations: item.customizations,
          image_url: item.image_url,
        })),
        subtotal: totalPrice,
        deliveryFee,
        discount,
        total: totalPrice + deliveryFee - discount,
        paymentMethod: "pending",
        couponCode: appliedCoupon?.code,
      };

      const order = await foodService.createFoodOrder(orderData);

      if (order) {
        clearCart();
        
        // Redirecionar para pagamento
        router.push(`/payment/checkout?amount=${orderData.total}&orderId=${order.id}&type=food&description=Pedido de comida`);
      } else {
        toast({
          title: "Erro ao criar pedido",
          description: "Tente novamente",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error creating order:", error);
      toast({
        title: "Erro",
        description: "Não foi possível criar o pedido",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  }

  if (items.length === 0) {
    return (
      <>
        <SEO title="Carrinho Vazio - Food Delivery" />
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
          <Header onLoginClick={() => {}} onCitySelect={() => {}} />
          
          <main className="container py-16 px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto text-center"
            >
              <div className="text-8xl mb-6">🛒</div>
              <h1 className="text-3xl font-black text-slate-800 mb-4">
                Seu carrinho está vazio
              </h1>
              <p className="text-slate-600 mb-8">
                Adicione itens deliciosos ao seu carrinho para continuar
              </p>
              <Button
                onClick={() => router.push("/food")}
                className="h-14 px-8 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 font-bold"
              >
                <Home className="w-5 h-5 mr-2" />
                Ver Restaurantes
              </Button>
            </motion.div>
          </main>
        </div>
      </>
    );
  }

  const finalTotal = totalPrice + deliveryFee - discount;

  return (
    <>
      <SEO title="Carrinho - Food Delivery" />
      
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />

        <main className="container pb-24 pt-6 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <h1 className="text-4xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-8">
              Meu Carrinho
            </h1>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Items List */}
              <div className="lg:col-span-2 space-y-4">
                <Card className="rounded-3xl shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingBag className="w-6 h-6 text-orange-600" />
                      Itens ({totalItems})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {items.map((item) => (
                      <div
                        key={`${item.id}-${JSON.stringify(item.customizations)}`}
                        className="flex gap-4 p-4 rounded-2xl bg-slate-50 border-2 border-slate-100"
                      >
                        {item.image_url && (
                          <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-200 flex-shrink-0">
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="flex-1">
                          <h3 className="font-bold text-slate-800 mb-1">
                            {item.name}
                          </h3>
                          <p className="text-sm text-slate-600 mb-2">
                            {item.restaurantName}
                          </p>
                          {item.customizations?.notes && (
                            <p className="text-xs text-slate-500 mb-2">
                              Obs: {item.customizations.notes}
                            </p>
                          )}
                          
                          <div className="flex items-center gap-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 rounded-lg p-0"
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="font-bold w-8 text-center">
                              {item.quantity}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 rounded-lg p-0"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex flex-col items-end justify-between">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeItem(item.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                          <p className="text-xl font-black text-orange-600">
                            R$ {(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Delivery Info */}
                <Card className="rounded-3xl shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="w-6 h-6 text-orange-600" />
                      Entrega
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label className="text-sm font-bold text-slate-700 mb-2 block">
                        Endereço de Entrega *
                      </Label>
                      <Input
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Rua, número, bairro, cidade"
                        className="h-12 rounded-2xl"
                      />
                    </div>

                    <div>
                      <Label className="text-sm font-bold text-slate-700 mb-2 block">
                        Instruções de Entrega (Opcional)
                      </Label>
                      <Textarea
                        value={deliveryInstructions}
                        onChange={(e) => setDeliveryInstructions(e.target.value)}
                        placeholder="Ex: Apartamento 101, interfone 23"
                        className="rounded-2xl"
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Summary */}
              <div className="space-y-4">
                {/* Coupon */}
                <Card className="rounded-3xl shadow-lg border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Tag className="w-5 h-5 text-orange-600" />
                      Cupom
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Código do cupom"
                        className="h-12 rounded-2xl"
                        disabled={!!appliedCoupon}
                      />
                      <Button
                        onClick={handleApplyCoupon}
                        disabled={!couponCode.trim() || !!appliedCoupon}
                        className="h-12 px-6 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                      >
                        Aplicar
                      </Button>
                    </div>
                    {appliedCoupon && (
                      <Badge className="bg-green-500 text-white">
                        ✓ Cupom {appliedCoupon.code} aplicado
                      </Badge>
                    )}
                  </CardContent>
                </Card>

                {/* Total */}
                <Card className="rounded-3xl shadow-lg border-0 overflow-hidden">
                  <div className="bg-gradient-to-br from-orange-600 to-red-600 p-6 text-white">
                    <h3 className="text-lg font-black mb-4">Resumo do Pedido</h3>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>R$ {totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Taxa de entrega</span>
                        <span>R$ {deliveryFee.toFixed(2)}</span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-green-200">
                          <span>Desconto</span>
                          <span>- R$ {discount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="h-px bg-white/20 my-3" />
                      <div className="flex justify-between text-xl font-black">
                        <span>Total</span>
                        <span>R$ {finalTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-6">
                    <Button
                      onClick={handleCheckout}
                      disabled={isProcessing || !deliveryAddress.trim()}
                      className="w-full h-14 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 font-bold text-lg"
                    >
                      {isProcessing ? (
                        <>
                          <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Processando...
                        </>
                      ) : (
                        <>
                          Finalizar Pedido
                          <ArrowRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </>
  );
}