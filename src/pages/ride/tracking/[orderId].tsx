import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Car, MapPin, Navigation, Clock, Phone, MessageSquare, 
  Star, CheckCircle2, Loader2, AlertCircle, X
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type ServiceProvider = Database["public"]["Tables"]["service_providers"]["Row"];

export default function TrackRide() {
  const router = useRouter();
  const { orderId } = router.query;
  const { toast } = useToast();
  
  const [order, setOrder] = useState<Order | null>(null);
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (orderId && typeof orderId === "string") {
      loadOrder(orderId);
      subscribeToOrderUpdates(orderId);
    }
  }, [orderId]);

  async function loadOrder(id: string) {
    setIsLoading(true);
    
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .single();

    if (orderError || !orderData) {
      toast({
        title: "Erro ao carregar pedido",
        description: "Pedido não encontrado",
        variant: "destructive",
      });
      router.push("/");
      return;
    }

    setOrder(orderData as Order);

    if (orderData.provider_id) {
      const { data: providerData } = await supabase
        .from("service_providers")
        .select("*")
        .eq("id", orderData.provider_id)
        .single();

      if (providerData) {
        setProvider(providerData as ServiceProvider);
      }
    }

    setIsLoading(false);
  }

  function subscribeToOrderUpdates(id: string) {
    const channel = supabase
      .channel(`order-${id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setOrder(payload.new as Order);
          
          if (payload.new.status === "confirmed") {
            toast({
              title: "Motorista confirmado! 🎉",
              description: "Seu motorista está a caminho",
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function handleCancelOrder() {
    if (!orderId || typeof orderId !== "string") return;

    const { error } = await supabase
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", orderId);

    if (error) {
      toast({
        title: "Erro ao cancelar",
        description: "Tente novamente",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Corrida cancelada",
      description: "Você pode solicitar uma nova corrida a qualquer momento",
    });
    router.push("/");
  }

  function getStatusInfo() {
    if (!order) return { icon: Loader2, text: "Carregando...", color: "blue", bgColor: "blue" };

    const statusMap = {
      pending: { 
        icon: Loader2, 
        text: "Procurando motorista...", 
        color: "blue",
        bgColor: "blue",
        description: "Aguarde enquanto encontramos o melhor motorista para você"
      },
      confirmed: { 
        icon: CheckCircle2, 
        text: "Motorista confirmado!", 
        color: "emerald",
        bgColor: "emerald",
        description: "Seu motorista está a caminho do ponto de partida"
      },
      in_progress: { 
        icon: Car, 
        text: "Em andamento", 
        color: "purple",
        bgColor: "purple",
        description: "Você está a caminho do seu destino"
      },
      completed: { 
        icon: CheckCircle2, 
        text: "Corrida concluída!", 
        color: "green",
        bgColor: "green",
        description: "Obrigado por usar nosso serviço!"
      },
      cancelled: { 
        icon: X, 
        text: "Cancelada", 
        color: "red",
        bgColor: "red",
        description: "Esta corrida foi cancelada"
      },
    };

    return statusMap[order.status as keyof typeof statusMap] || statusMap.pending;
  }

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <>
      <SEO
        title="Rastrear Corrida - GoCar"
        description="Acompanhe sua corrida em tempo real"
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <Header
          onLoginClick={() => {}}
          onCitySelect={() => {}}
        />

        <main className="container max-w-2xl pb-24 pt-6 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Status Card */}
            <Card className="rounded-3xl shadow-xl border-0 overflow-hidden mb-6">
              <div className={`bg-gradient-to-r from-${statusInfo.bgColor}-500 to-${statusInfo.bgColor}-600 p-8 text-white text-center`}>
                <motion.div
                  animate={{ rotate: order?.status === "pending" ? 360 : 0 }}
                  transition={{ duration: 2, repeat: order?.status === "pending" ? Infinity : 0 }}
                  className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-4"
                >
                  <StatusIcon className="w-10 h-10" />
                </motion.div>
                <h2 className="text-2xl font-black mb-2">{statusInfo.text}</h2>
                <p className="text-white/90 text-sm">{statusInfo.description}</p>
              </div>

              <CardContent className="p-6">
                {/* Trip Details */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-600 font-medium mb-1">Origem</p>
                      <p className="font-bold text-slate-800">{order?.pickup_location}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Navigation className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-600 font-medium mb-1">Destino</p>
                      <p className="font-bold text-slate-800">{order?.delivery_location}</p>
                    </div>
                  </div>
                </div>

                {/* Driver Info */}
                <AnimatePresence>
                  {provider && order?.status !== "pending" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-4"
                    >
                      <p className="text-xs text-slate-600 font-bold mb-3">SEU MOTORISTA</p>
                      <div className="flex items-center gap-4">
                        <Avatar className="w-14 h-14 border-4 border-white shadow-lg">
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-lg">
                            {provider.name?.charAt(0) || "M"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-bold text-slate-800">{provider.name}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-bold text-slate-700">{provider.rating || 5.0}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            className="rounded-full bg-blue-600 hover:bg-blue-700"
                          >
                            <Phone className="w-5 h-5" />
                          </Button>
                          <Button
                            size="icon"
                            onClick={() => setShowChat(!showChat)}
                            className="rounded-full bg-purple-600 hover:bg-purple-700"
                          >
                            <MessageSquare className="w-5 h-5" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <div className="mt-6 space-y-3">
                  {order?.status === "pending" && (
                    <Button
                      onClick={handleCancelOrder}
                      variant="outline"
                      className="w-full h-12 rounded-2xl border-2 border-red-200 text-red-600 hover:bg-red-50 font-bold"
                    >
                      Cancelar Corrida
                    </Button>
                  )}

                  {order?.status === "completed" && (
                    <Button
                      onClick={() => router.push("/")}
                      className="w-full h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold"
                    >
                      Solicitar Nova Corrida
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Price Info */}
            {order?.estimated_price && (
              <Card className="rounded-2xl shadow-sm border-0">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Preço estimado</span>
                    <span className="text-2xl font-black text-slate-800">
                      R$ {order.estimated_price.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </main>
      </div>
    </>
  );
}