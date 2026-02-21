import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Car, DollarSign, Star, Clock, MapPin, Navigation,
  CheckCircle2, X, TrendingUp, Award
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { userService } from "@/services/userService";
import { rideService } from "@/services/rideService";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Ride = Database["public"]["Tables"]["rides"]["Row"];

export default function ProviderDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<Profile | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [availableRides, setAvailableRides] = useState<Ride[]>([]);
  const [myRides, setMyRides] = useState<Ride[]>([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    completedRides: 0,
    rating: 5.0,
  });

  useEffect(() => {
    checkProvider();
  }, []);

  useEffect(() => {
    if (user && isOnline) {
      loadRides();
      subscribeToRides();
    }
  }, [user, isOnline]);

  async function checkProvider() {
    const profile = await userService.getCurrentProfile();
    if (!profile) {
      toast({
        title: "Acesso negado",
        description: "Faça login para acessar o painel",
        variant: "destructive",
      });
      router.push("/");
      return;
    }

    // Check if user has driver role (service_provider)
    if (profile.role !== "service_provider" && profile.role !== "admin") {
       toast({
        title: "Acesso negado",
        description: "Apenas prestadores de serviço podem acessar esta área",
        variant: "destructive",
      });
      router.push("/");
      return;
    }

    setUser(profile);
    setIsOnline(profile.is_active || false);
    setStats(prev => ({ ...prev, rating: profile.rating || 5.0 }));
  }

  async function loadRides() {
    if (!user) return;

    // Load available rides in the city
    const available = await rideService.getAvailableRides(user.city_id || undefined);
    setAvailableRides(available);

    // Load driver's active and past rides
    const mine = await rideService.getDriverRides(user.id);
    setMyRides(mine);

    // Calculate stats
    const completed = mine.filter(r => r.status === "completed");
    const totalEarnings = completed.reduce((sum, r) => sum + (r.final_price || r.estimated_price || 0), 0);
    
    setStats(prev => ({
      ...prev,
      totalEarnings,
      completedRides: completed.length,
    }));
  }

  function subscribeToRides() {
    if (!user) return;

    const channel = supabase
      .channel("available-rides")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "rides",
          filter: `status=eq.requested`,
        },
        () => {
          loadRides();
          toast({
            title: "Nova corrida disponível! 🚗",
            description: "Aceite para iniciar",
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function handleToggleOnline(checked: boolean) {
    if (!user) return;

    // In a real app we would update a specific driver availability table
    // For now we just update local state since profiles table doesn't have is_available
    setIsOnline(checked);
    
    if (checked) {
      loadRides();
    } else {
      setAvailableRides([]);
    }

    toast({
      title: checked ? "Você está online! 🟢" : "Você está offline 🔴",
      description: checked ? "Aguardando novas corridas" : "Não receberá novas corridas",
    });
  }

  async function handleAcceptRide(rideId: string) {
    if (!user) return;

    const success = await rideService.acceptRide(rideId, user.id);
    
    if (success) {
      toast({
        title: "Corrida aceita! 🎉",
        description: "Entre em contato com o passageiro",
      });
      loadRides();
    } else {
      toast({
        title: "Erro ao aceitar corrida",
        description: "Talvez outro motorista já tenha aceitado",
        variant: "destructive",
      });
    }
  }

  async function handleUpdateStatus(rideId: string, status: any) {
    const success = await rideService.updateRideStatus(rideId, status);
    
    if (success) {
      toast({
        title: "Status atualizado! ✅",
      });
      loadRides();
    }
  }

  // Filter active rides (accepted or in_progress)
  const activeRides = myRides.filter(r => r.status === "accepted" || r.status === "in_progress");

  return (
    <>
      <SEO
        title="Dashboard do Motorista - GoCar"
        description="Gerencie suas corridas e ganhos"
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <Header
          onLoginClick={() => {}}
          onCitySelect={() => {}}
        />

        <main className="container max-w-6xl pb-24 pt-6 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Dashboard do Motorista
                </h1>
                <p className="text-slate-600 mt-1">Gerencie suas corridas e ganhos</p>
              </div>
              
              <Card className="rounded-2xl shadow-lg border-0 p-4">
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-slate-600 font-medium">Status</p>
                    <p className="text-sm font-bold text-slate-800">
                      {isOnline ? "Online 🟢" : "Offline 🔴"}
                    </p>
                  </div>
                  <Switch checked={isOnline} onCheckedChange={handleToggleOnline} />
                </div>
              </Card>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card className="rounded-2xl shadow-sm border-0">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center">
                      <DollarSign className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 font-medium">Ganhos Totais</p>
                      <p className="text-2xl font-black text-slate-800">
                        R$ {stats.totalEarnings.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm border-0">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center">
                      <TrendingUp className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 font-medium">Corridas Completas</p>
                      <p className="text-2xl font-black text-slate-800">{stats.completedRides}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm border-0">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-2xl flex items-center justify-center">
                      <Star className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 font-medium">Avaliação</p>
                      <p className="text-2xl font-black text-slate-800">{stats.rating.toFixed(1)} ⭐</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Rides (In Progress) */}
            {activeRides.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                  🚗 Corridas em Andamento
                </h2>
                <div className="space-y-4">
                  {activeRides.map((ride) => (
                    <Card key={ride.id} className="rounded-2xl shadow-lg border-0 border-l-8 border-l-purple-500">
                      <CardContent className="p-6">
                        <div className="space-y-4 mb-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                                <Car className="w-5 h-5 text-purple-600" />
                              </div>
                              <div>
                                <p className="font-bold text-slate-800">
                                  {ride.status === "accepted" ? "A caminho do passageiro" : "Em rota de destino"}
                                </p>
                                <p className="text-xs text-slate-600">Corrida #{ride.id.slice(0, 8)}</p>
                              </div>
                            </div>
                            
                            {ride.status === "accepted" ? (
                              <Button
                                onClick={() => handleUpdateStatus(ride.id, "in_progress")}
                                className="h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold"
                              >
                                Iniciar Corrida
                              </Button>
                            ) : (
                              <Button
                                onClick={() => handleUpdateStatus(ride.id, "completed")}
                                className="h-10 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold"
                              >
                                Finalizar
                              </Button>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                            <div>
                              <p className="text-xs text-slate-600 font-medium mb-1">Origem</p>
                              <p className="text-sm font-bold text-slate-800">{ride.pickup_address}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-600 font-medium mb-1">Destino</p>
                              <p className="text-sm font-bold text-slate-800">{ride.dropoff_address}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Available Rides (Pending) */}
            {isOnline && availableRides.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                  🔔 Novas Corridas Disponíveis
                </h2>
                <div className="space-y-4">
                  <AnimatePresence>
                    {availableRides.map((ride) => (
                      <motion.div
                        key={ride.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        <Card className="rounded-2xl shadow-lg border-0 overflow-hidden">
                          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
                            <div className="flex items-center justify-between">
                              <p className="font-bold">Nova Solicitação</p>
                              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm font-medium">Agora</span>
                              </div>
                            </div>
                          </div>
                          <CardContent className="p-6">
                            <div className="space-y-4 mb-4">
                              <div className="flex items-start gap-3">
                                <MapPin className="w-5 h-5 text-blue-600 mt-1" />
                                <div>
                                  <p className="text-xs text-slate-600 font-medium">Origem</p>
                                  <p className="font-bold text-slate-800">{ride.pickup_address}</p>
                                </div>
                              </div>
                              <div className="flex items-start gap-3">
                                <Navigation className="w-5 h-5 text-purple-600 mt-1" />
                                <div>
                                  <p className="text-xs text-slate-600 font-medium">Destino</p>
                                  <p className="font-bold text-slate-800">{ride.dropoff_address}</p>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t">
                              <div>
                                <p className="text-xs text-slate-600 font-medium">Preço Estimado</p>
                                <p className="text-xl font-black text-emerald-600">
                                  R$ {ride.estimated_price?.toFixed(2)}
                                </p>
                              </div>
                              <Button
                                onClick={() => handleAcceptRide(ride.id)}
                                className="h-12 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold"
                              >
                                Aceitar Corrida
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Empty State */}
            {isOnline && availableRides.length === 0 && activeRides.length === 0 && (
              <Card className="rounded-3xl shadow-sm border-0 p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <Car className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">
                  Aguardando novas corridas...
                </h3>
                <p className="text-slate-600">
                  Você receberá uma notificação quando houver uma nova corrida disponível
                </p>
              </Card>
            )}

            {!isOnline && (
              <Card className="rounded-3xl shadow-sm border-0 p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-10 h-10 text-slate-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">
                  Você está offline
                </h3>
                <p className="text-slate-600 mb-4">
                  Ative seu status online para começar a receber corridas
                </p>
                <Button
                  onClick={() => handleToggleOnline(true)}
                  className="h-12 px-8 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold"
                >
                  Ficar Online
                </Button>
              </Card>
            )}
          </motion.div>
        </main>
      </div>
    </>
  );
}