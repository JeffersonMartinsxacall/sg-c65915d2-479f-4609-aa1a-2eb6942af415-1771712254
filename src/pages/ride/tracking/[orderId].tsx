import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Car, MapPin, Navigation, Clock, Phone, MessageSquare, 
  Star, CheckCircle2, Loader2, AlertCircle, X, CreditCard
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { rideService } from "@/services/rideService";
import type { Database } from "@/integrations/supabase/types";

type Ride = Database["public"]["Tables"]["rides"]["Row"];
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export default function TrackRide() {
  const router = useRouter();
  const { orderId } = router.query;
  const { toast } = useToast();
  
  const [ride, setRide] = useState<Ride | null>(null);
  const [driver, setDriver] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (orderId && typeof orderId === "string") {
      loadRide(orderId);
      subscribeToRideUpdates(orderId);
    }
  }, [orderId]);

  async function loadRide(id: string) {
    setIsLoading(true);
    const rideData = await rideService.getRide(id);

    if (!rideData) {
      toast({
        title: "Erro ao carregar corrida",
        description: "Corrida não encontrada",
        variant: "destructive",
      });
      router.push("/");
      return;
    }

    setRide(rideData);

    if (rideData.driver_id) {
      loadDriver(rideData.driver_id);
    }

    setIsLoading(false);
  }

  async function loadDriver(driverId: string) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", driverId)
      .single();

    if (data) {
      setDriver(data);
    }
  }

  function subscribeToRideUpdates(id: string) {
    const channel = supabase
      .channel(`ride-${id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "rides",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          const updatedRide = payload.new as Ride;
          setRide(updatedRide);
          
          if (updatedRide.status === "accepted" && !driver) {
            toast({
              title: "Motorista encontrado! 🎉",
              description: "Seu motorista está a caminho",
            });
            if (updatedRide.driver_id) {
              loadDriver(updatedRide.driver_id);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function handleCancelRide() {
    if (!orderId || typeof orderId !== "string") return;

    const success = await rideService.cancelRide(orderId);

    if (!success) {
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

  function handlePayment() {
    if (!ride) return;
    
    router.push({
      pathname: "/payment/checkout",
      query: {
        amount: ride.estimated_price?.toFixed(2) || "0.00",
        rideId: ride.id,
        description: `Pagamento da corrida - ${ride.pickup_address} → ${ride.dropoff_address}`,
      },
    });
  }

  function getStatusInfo() {
    if (!ride) return { 
      icon: Loader2, 
      text: "Carregando...", 
      color: "blue", 
      bgColor: "blue",
      description: "Carregando informações da corrida..." 
    };

    const statusMap = {
      requested: { 
        icon: Loader2, 
        text: "Procurando motorista...", 
        color: "blue",
        bgColor: "blue",
        description: "Aguarde enquanto encontramos o melhor motorista para você"
      },
      accepted: { 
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

    return statusMap[ride.status as keyof typeof statusMap] || statusMap.requested;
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
                  animate={{ rotate: ride?.status === "requested" ? 360 : 0 }}
                  transition={{ duration: 2, repeat: ride?.status === "requested" ? Infinity : 0 }}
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
                      <p className="font-bold text-slate-800">{ride?.pickup_address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Navigation className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-600 font-medium mb-1">Destino</p>
                      <p className="font-bold text-slate-800">{ride?.dropoff_address}</p>
                    </div>
                  </div>
                </div>

                {/* Driver Info */}
                <AnimatePresence>
                  {driver && ride?.status !== "requested" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-4 mb-6"
                    >
                      <p className="text-xs text-slate-600 font-bold mb-3">SEU MOTORISTA</p>
                      <div className="flex items-center gap-4">
                        <Avatar className="w-14 h-14 border-4 border-white shadow-lg">
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-lg">
                            {driver.full_name?.charAt(0) || "M"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-bold text-slate-800">{driver.full_name}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-bold text-slate-700">{driver.rating || 5.0}</span>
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
                <div className="space-y-3">
                  {ride?.status === "requested" && (
                    <Button
                      onClick={handleCancelRide}
                      variant="outline"
                      className="w-full h-12 rounded-2xl border-2 border-red-200 text-red-600 hover:bg-red-50 font-bold"
                    >
                      Cancelar Corrida
                    </Button>
                  )}

                  {ride?.status === "completed" && (
                    <>
                      <Button
                        onClick={handlePayment}
                        className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 font-bold text-lg"
                      >
                        <CreditCard className="w-5 h-5 mr-2" />
                        Pagar R$ {ride.estimated_price?.toFixed(2) || "0.00"}
                      </Button>
                      <Button
                        onClick={() => router.push("/")}
                        variant="outline"
                        className="w-full h-12 rounded-2xl border-2 font-bold"
                      >
                        Solicitar Nova Corrida
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Price Info */}
            {ride?.estimated_price && (
              <Card className="rounded-2xl shadow-sm border-0">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Preço estimado</span>
                    <span className="text-2xl font-black text-slate-800">
                      R$ {ride.estimated_price.toFixed(2)}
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