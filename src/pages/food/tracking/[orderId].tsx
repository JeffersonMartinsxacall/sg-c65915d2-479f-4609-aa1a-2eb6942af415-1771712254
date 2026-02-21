import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { 
  ArrowLeft, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Star,
  Package,
  ChefHat,
  Bike,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { foodService } from "@/services/foodService";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type FoodOrder = Database["public"]["Tables"]["food_orders"]["Row"] & {
  restaurants?: Partial<Database["public"]["Tables"]["restaurants"]["Row"]>;
  profiles?: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
  delivery_driver?: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
};

export default function TrackFoodOrder() {
  const router = useRouter();
  const { orderId } = router.query;
  const { toast } = useToast();

  const [order, setOrder] = useState<FoodOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  useEffect(() => {
    if (orderId) {
      loadOrder();
      subscribeToOrderUpdates();
    }
  }, [orderId]);

  async function loadOrder() {
    setIsLoading(true);
    const data = await foodService.getFoodOrder(orderId as string);
    setOrder(data);
    setIsLoading(false);
  }

  function subscribeToOrderUpdates() {
    const channel = supabase
      .channel(`food_order:${orderId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "food_orders",
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          setOrder((prev) => (prev ? { ...prev, ...payload.new } : null));
          
          // Notificação de mudança de status
          const newStatus = (payload.new as any).status;
          if (newStatus === "accepted") {
            toast({ title: "✅ Pedido aceito pelo restaurante!" });
          } else if (newStatus === "preparing") {
            toast({ title: "👨‍🍳 Seu pedido está sendo preparado!" });
          } else if (newStatus === "ready") {
            toast({ title: "🎉 Pedido pronto para retirada!" });
          } else if (newStatus === "picked_up") {
            toast({ title: "🚴 Entregador a caminho!" });
          } else if (newStatus === "delivered") {
            toast({ title: "✨ Pedido entregue! Bom apetite!" });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function handleRateOrder() {
    if (!order || rating === 0) return;

    setIsSubmittingRating(true);
    const result = await foodService.rateOrder(order.id, rating);
    
    if (result) {
      toast({
        title: "Avaliação enviada!",
        description: "Obrigado pelo seu feedback",
      });
      setOrder(result);
    }
    
    setIsSubmittingRating(false);
  }

  function getStatusInfo() {
    if (!order) return { 
      icon: Package, 
      color: "slate", 
      text: "Carregando...",
      progress: 0,
      description: "Carregando informações do pedido..."
    };

    const statusMap = {
      pending: { 
        icon: Clock, 
        color: "yellow", 
        text: "Aguardando Restaurante", 
        progress: 15,
        description: "Aguardando confirmação do restaurante"
      },
      accepted: { 
        icon: CheckCircle2, 
        color: "blue", 
        text: "Pedido Confirmado", 
        progress: 30,
        description: "O restaurante aceitou seu pedido"
      },
      preparing: { 
        icon: ChefHat, 
        color: "purple", 
        text: "Preparando", 
        progress: 50,
        description: "Seu pedido está sendo preparado com carinho"
      },
      ready: { 
        icon: Package, 
        color: "orange", 
        text: "Pronto", 
        progress: 70,
        description: "Pedido pronto, aguardando entregador"
      },
      picked_up: { 
        icon: Bike, 
        color: "indigo", 
        text: "A Caminho", 
        progress: 85,
        description: "Entregador saiu para entrega"
      },
      delivered: { 
        icon: CheckCircle2, 
        color: "green", 
        text: "Entregue", 
        progress: 100,
        description: "Pedido entregue com sucesso!"
      },
      cancelled: { 
        icon: XCircle, 
        color: "red", 
        text: "Cancelado", 
        progress: 0,
        description: "Pedido cancelado"
      },
    };

    return statusMap[order.status as keyof typeof statusMap] || statusMap.pending;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando pedido...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-xl text-slate-600">Pedido não encontrado</p>
          <Button
            onClick={() => router.push("/food")}
            className="mt-6"
          >
            Voltar para Restaurantes
          </Button>
        </div>
      </div>
    );
  }

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  return (
    <>
      <SEO title={`Pedido #${order.order_number} - Food Delivery`} />

      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />

        <main className="container pb-24 pt-6 px-4">
          <Button
            variant="ghost"
            onClick={() => router.push("/food")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto space-y-6"
          >
            {/* Status Card */}
            <Card className="rounded-3xl shadow-xl border-0 overflow-hidden">
              <div className={`bg-gradient-to-br from-${statusInfo.color}-500 to-${statusInfo.color}-600 p-8 text-white`}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm opacity-90 mb-1">Pedido</p>
                    <h1 className="text-3xl font-black">#{order.order_number}</h1>
                  </div>
                  <StatusIcon className="w-16 h-16 opacity-80" />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold">{statusInfo.text}</span>
                    <span className="text-sm opacity-90">{statusInfo.progress}%</span>
                  </div>
                  <Progress value={statusInfo.progress} className="h-3 bg-white/20" />
                  <p className="text-sm opacity-90">{statusInfo.description}</p>
                </div>
              </div>

              <CardContent className="p-8">
                {/* Restaurant Info */}
                {order.restaurants && (
                  <div className="mb-6 pb-6 border-b">
                    <div className="flex items-center gap-4">
                      {order.restaurants.logo_url && (
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100">
                          <img
                            src={order.restaurants.logo_url}
                            alt={order.restaurants.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <h3 className="font-black text-lg text-slate-800">
                          {order.restaurants.name}
                        </h3>
                        <p className="text-sm text-slate-600">
                          {order.restaurants.address}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items */}
                <div className="mb-6 pb-6 border-b">
                  <h3 className="font-bold text-slate-800 mb-4">Itens do Pedido</h3>
                  <div className="space-y-3">
                    {order.items && Array.isArray(order.items) && order.items.map((item: any, index: number) => (
                      <div key={index} className="flex justify-between items-center">
                        <div className="flex-1">
                          <p className="font-medium text-slate-800">
                            {item.quantity}x {item.name}
                          </p>
                          {item.customizations?.notes && (
                            <p className="text-xs text-slate-500">
                              Obs: {item.customizations.notes}
                            </p>
                          )}
                        </div>
                        <p className="font-bold text-slate-700">
                          R$ {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Address */}
                <div className="mb-6 pb-6 border-b">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-orange-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-slate-800 mb-1">Endereço de Entrega</p>
                      <p className="text-slate-600">{order.delivery_address}</p>
                      {order.delivery_instructions && (
                        <p className="text-sm text-slate-500 mt-2">
                          Instruções: {order.delivery_instructions}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delivery Driver */}
                {order.delivery_driver && order.status !== "pending" && order.status !== "accepted" && (
                  <div className="mb-6 pb-6 border-b">
                    <h3 className="font-bold text-slate-800 mb-4">Entregador</h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-200">
                          {order.delivery_driver.avatar_url ? (
                            <img
                              src={order.delivery_driver.avatar_url}
                              alt={order.delivery_driver.full_name || "Entregador"}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-full h-full p-3 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">
                            {order.delivery_driver.full_name || "Entregador"}
                          </p>
                        </div>
                      </div>
                      {order.delivery_driver.phone && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => window.open(`tel:${order.delivery_driver?.phone}`)}
                        >
                          <Phone className="w-4 h-4 mr-2" />
                          Ligar
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {/* Payment Summary */}
                <div className="space-y-2 text-sm mb-6">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="text-slate-800">R$ {order.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Taxa de entrega</span>
                    <span className="text-slate-800">R$ {order.delivery_fee.toFixed(2)}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Desconto</span>
                      <span>- R$ {order.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="h-px bg-slate-200 my-2" />
                  <div className="flex justify-between text-lg">
                    <span className="font-bold text-slate-800">Total</span>
                    <span className="font-black text-orange-600">
                      R$ {order.total.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Rating */}
                {order.status === "delivered" && !order.rating && (
                  <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6">
                    <h3 className="font-bold text-slate-800 mb-4 text-center">
                      Como foi sua experiência?
                    </h3>
                    <div className="flex justify-center gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setRating(star)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-10 h-10 ${
                              star <= rating
                                ? "text-yellow-500 fill-yellow-500"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <Button
                      onClick={handleRateOrder}
                      disabled={rating === 0 || isSubmittingRating}
                      className="w-full h-12 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                    >
                      {isSubmittingRating ? "Enviando..." : "Enviar Avaliação"}
                    </Button>
                  </div>
                )}

                {order.rating && (
                  <div className="bg-green-50 rounded-2xl p-6 text-center">
                    <p className="text-green-800 font-bold mb-2">
                      ✓ Avaliação enviada
                    </p>
                    <div className="flex justify-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-6 h-6 ${
                            star <= order.rating!
                              ? "text-yellow-500 fill-yellow-500"
                              : "text-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </>
  );
}