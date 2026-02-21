import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Car, Bike, MapPin, DollarSign, Clock, Star, TrendingUp, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { rideService } from "@/services/rideService";
import { authService } from "@/services/authService";
import { userService } from "@/services/userService";
import { motion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";

type Ride = Database["public"]["Tables"]["rides"]["Row"];
type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type VehicleCategory = Database["public"]["Tables"]["ride_vehicle_categories"]["Row"];

export default function ProviderDashboard() {
  const router = useRouter();
  const { toast } = useToast();

  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [availableRides, setAvailableRides] = useState<Ride[]>([]);
  const [myRides, setMyRides] = useState<Ride[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [selectedVehicleType, setSelectedVehicleType] = useState<"car" | "motorcycle" | null>(null);
  
  // Stats
  const [stats, setStats] = useState({
    todayEarnings: 0,
    todayRides: 0,
    rating: 0,
    totalRatings: 0,
  });

  useEffect(() => {
    checkAuth();
    loadCategories();
  }, []);

  useEffect(() => {
    if (userId) {
      loadProfile();
      loadStats();
      loadMyRides();
      subscribeToNewRides();
    }
  }, [userId]);

  useEffect(() => {
    if (selectedVehicleType) {
      loadAvailableRides();
    }
  }, [selectedVehicleType]);

  async function checkAuth() {
    const user = await authService.getCurrentUser();
    if (!user) {
      toast({
        title: "Autenticação necessária",
        description: "Faça login para acessar o painel",
        variant: "destructive",
      });
      router.push("/");
      return;
    }
    setUserId(user.id);
  }

  async function loadProfile() {
    if (!userId) return;
    const profileData = await userService.getUserProfile(userId);
    setProfile(profileData);
  }

  async function loadCategories() {
    const cats = await rideService.getVehicleCategories();
    setCategories(cats);
  }

  async function loadStats() {
    if (!userId) return;

    try {
      // Buscar corridas completadas hoje
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: todayRides, error } = await (supabase as any)
        .from("rides")
        .select("final_price")
        .eq("driver_id", userId)
        .eq("status", "completed")
        .gte("created_at", today.toISOString());

      if (error) throw error;

      const earnings = (todayRides || []).reduce((sum: number, ride: any) => sum + (ride.final_price || 0), 0);
      const ridesCount = (todayRides || []).length;

      setStats({
        todayEarnings: earnings,
        todayRides: ridesCount,
        rating: profile?.rating || 0,
        totalRatings: profile?.total_ratings || 0,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  }

  async function loadAvailableRides() {
    if (!selectedVehicleType) return;

    try {
      const rides = await rideService.getAvailableRides(selectedVehicleType);
      setAvailableRides(rides);
    } catch (error) {
      console.error("Error loading available rides:", error);
    }
  }

  async function loadMyRides() {
    if (!userId) return;

    try {
      const rides = await rideService.getDriverRides(userId);
      setMyRides(rides);
    } catch (error) {
      console.error("Error loading my rides:", error);
    }
  }

  function subscribeToNewRides() {
    const channel = supabase
      .channel("new-rides")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "rides",
          filter: `status=eq.requested`,
        },
        () => {
          toast({
            title: "🚗 Nova corrida disponível!",
            description: "Confira as corridas disponíveis",
          });
          loadAvailableRides();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function handleAcceptRide(rideId: string) {
    if (!userId) return;

    const success = await rideService.acceptRide(rideId, userId);
    if (success) {
      toast({
        title: "✅ Corrida aceita!",
        description: "Dirija-se ao local de partida",
      });
      loadAvailableRides();
      loadMyRides();
    } else {
      toast({
        title: "Erro ao aceitar corrida",
        description: "Tente novamente",
        variant: "destructive",
      });
    }
  }

  async function handleCompleteRide(rideId: string) {
    const success = await rideService.completeRide(rideId);
    if (success) {
      toast({
        title: "✅ Corrida finalizada!",
        description: "Pagamento processado com sucesso",
      });
      loadMyRides();
      loadStats();
    } else {
      toast({
        title: "Erro ao finalizar corrida",
        description: "Tente novamente",
        variant: "destructive",
      });
    }
  }

  async function handleStartRide(rideId: string) {
    const success = await rideService.startRide(rideId);
    if (success) {
      toast({
        title: "🚗 Corrida iniciada!",
        description: "Boa viagem!",
      });
      loadMyRides();
    } else {
      toast({
        title: "Erro ao iniciar corrida",
        description: "Tente novamente",
        variant: "destructive",
      });
    }
  }

  async function handleLogout() {
    await authService.signOut();
    router.push("/");
  }

  function getStatusBadge(status: string) {
    const badges: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      requested: { label: "Aguardando", variant: "outline" },
      accepted: { label: "Aceito", variant: "secondary" },
      in_progress: { label: "Em Andamento", variant: "default" },
      completed: { label: "Completo", variant: "secondary" },
      cancelled: { label: "Cancelado", variant: "destructive" },
    };
    const badge = badges[status] || badges.requested;
    return <Badge variant={badge.variant}>{badge.label}</Badge>;
  }

  function getVehicleIcon(type: string) {
    return type === "motorcycle" ? <Bike className="w-6 h-6" /> : <Car className="w-6 h-6" />;
  }

  function getCategoryName(categoryId: string | null) {
    if (!categoryId) return "N/A";
    const category = categories.find(c => c.id === categoryId);
    return category?.display_name || "N/A";
  }

  if (!userId || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Painel do Motorista - Gojek</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    Painel do Motorista
                  </h1>
                  <p className="text-sm text-gray-600">{profile.full_name || "Motorista"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" onClick={() => router.push("/")}>
                  Início
                </Button>
                <Button variant="ghost" size="icon" onClick={handleLogout}>
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          {/* Seleção de Tipo de Veículo */}
          {!selectedVehicleType && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto mb-8"
            >
              <Card className="border-2 border-indigo-200">
                <CardHeader>
                  <CardTitle className="text-center text-2xl">Selecione seu Tipo de Veículo</CardTitle>
                  <CardDescription className="text-center">
                    Escolha o tipo de veículo que você dirige para ver corridas disponíveis
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid md:grid-cols-2 gap-6">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Card
                      className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-orange-400"
                      onClick={() => setSelectedVehicleType("motorcycle")}
                    >
                      <CardContent className="pt-6 text-center space-y-4">
                        <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white">
                          <Bike className="w-12 h-12" />
                        </div>
                        <h3 className="text-2xl font-bold">Moto-Táxi</h3>
                        <p className="text-gray-600">Mais ágil no trânsito, ideal para passageiros solo</p>
                        <Button className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700">
                          Selecionar Moto
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Card
                      className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-blue-400"
                      onClick={() => setSelectedVehicleType("car")}
                    >
                      <CardContent className="pt-6 text-center space-y-4">
                        <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white">
                          <Car className="w-12 h-12" />
                        </div>
                        <h3 className="text-2xl font-bold">Carro</h3>
                        <p className="text-gray-600">Mais confortável, até 4 passageiros</p>
                        <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
                          Selecionar Carro
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Dashboard Principal */}
          {selectedVehicleType && (
            <>
              {/* Stats Cards */}
              <div className="grid md:grid-cols-4 gap-6 mb-8">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-gray-600">Ganhos Hoje</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-8 h-8 text-green-600" />
                        <span className="text-3xl font-black text-green-600">
                          R$ {stats.todayEarnings.toFixed(2)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-gray-600">Corridas Hoje</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-8 h-8 text-blue-600" />
                        <span className="text-3xl font-black text-blue-600">{stats.todayRides}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Card className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-gray-600">Avaliação</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        <Star className="w-8 h-8 text-yellow-600 fill-yellow-600" />
                        <span className="text-3xl font-black text-yellow-600">
                          {stats.rating > 0 ? stats.rating.toFixed(1) : "5.0"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {stats.totalRatings > 0 ? `${stats.totalRatings} avaliações` : "Sem avaliações"}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-gray-600">Veículo Ativo</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2">
                        {getVehicleIcon(selectedVehicleType)}
                        <span className="text-xl font-bold text-purple-600">
                          {selectedVehicleType === "motorcycle" ? "Moto-Táxi" : "Carro"}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 text-xs"
                        onClick={() => setSelectedVehicleType(null)}
                      >
                        Trocar Veículo
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="available" className="space-y-6">
                <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-2 bg-white/80 backdrop-blur-md p-1 rounded-2xl">
                  <TabsTrigger value="available" className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
                    🔔 Disponíveis ({availableRides.length})
                  </TabsTrigger>
                  <TabsTrigger value="my-rides" className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-purple-600 data-[state=active]:text-white">
                    🚗 Minhas Corridas ({myRides.filter(r => r.status !== "completed" && r.status !== "cancelled").length})
                  </TabsTrigger>
                </TabsList>

                {/* Available Rides */}
                <TabsContent value="available" className="space-y-4">
                  {availableRides.length === 0 ? (
                    <Card className="border-2 border-gray-200">
                      <CardContent className="pt-16 pb-16 text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                          {getVehicleIcon(selectedVehicleType)}
                        </div>
                        <h3 className="text-xl font-bold text-gray-600 mb-2">Nenhuma corrida disponível</h3>
                        <p className="text-gray-500">Aguarde novos pedidos de corrida</p>
                      </CardContent>
                    </Card>
                  ) : (
                    availableRides.map((ride) => (
                      <motion.div
                        key={ride.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                      >
                        <Card className="border-2 border-indigo-200 hover:shadow-xl transition-all">
                          <CardContent className="pt-6 space-y-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2 mb-2">
                                  {getVehicleIcon(ride.vehicle_type)}
                                  <h3 className="text-lg font-bold">{getCategoryName(ride.ride_category_id)}</h3>
                                  {getStatusBadge(ride.status)}
                                </div>
                                <p className="text-sm text-gray-500">
                                  Solicitado em {new Date(ride.created_at).toLocaleString("pt-BR")}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-2xl font-black text-green-600">
                                  R$ {(ride.estimated_price || 0).toFixed(2)}
                                </p>
                                <p className="text-xs text-gray-500">{(ride.estimated_distance || 0).toFixed(1)} km</p>
                              </div>
                            </div>

                            <div className="space-y-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                                  <MapPin className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="text-xs text-gray-500">Origem</p>
                                  <p className="font-medium text-sm">{ride.pickup_address}</p>
                                </div>
                              </div>
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                                  <MapPin className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                  <p className="text-xs text-gray-500">Destino</p>
                                  <p className="font-medium text-sm">{ride.dropoff_address}</p>
                                </div>
                              </div>
                            </div>

                            <Button
                              size="lg"
                              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold"
                              onClick={() => handleAcceptRide(ride.id)}
                            >
                              ✅ Aceitar Corrida
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  )}
                </TabsContent>

                {/* My Rides */}
                <TabsContent value="my-rides" className="space-y-4">
                  {myRides.filter(r => r.status !== "completed" && r.status !== "cancelled").length === 0 ? (
                    <Card className="border-2 border-gray-200">
                      <CardContent className="pt-16 pb-16 text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                          {getVehicleIcon(selectedVehicleType)}
                        </div>
                        <h3 className="text-xl font-bold text-gray-600 mb-2">Nenhuma corrida em andamento</h3>
                        <p className="text-gray-500">Aceite uma corrida para começar</p>
                      </CardContent>
                    </Card>
                  ) : (
                    myRides
                      .filter(r => r.status !== "completed" && r.status !== "cancelled")
                      .map((ride) => (
                        <motion.div
                          key={ride.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
                            <CardContent className="pt-6 space-y-4">
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="flex items-center gap-2 mb-2">
                                    {getVehicleIcon(ride.vehicle_type)}
                                    <h3 className="text-lg font-bold">{getCategoryName(ride.ride_category_id)}</h3>
                                    {getStatusBadge(ride.status)}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-2xl font-black text-green-600">
                                    R$ {(ride.estimated_price || 0).toFixed(2)}
                                  </p>
                                  <p className="text-xs text-gray-500">{(ride.estimated_distance || 0).toFixed(1)} km</p>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                                    <MapPin className="w-5 h-5 text-white" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500">Origem</p>
                                    <p className="font-medium text-sm">{ride.pickup_address}</p>
                                  </div>
                                </div>
                                <div className="flex items-start gap-3">
                                  <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                                    <MapPin className="w-5 h-5 text-white" />
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-500">Destino</p>
                                    <p className="font-medium text-sm">{ride.dropoff_address}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex gap-3">
                                {ride.status === "accepted" && (
                                  <Button
                                    size="lg"
                                    className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                                    onClick={() => handleStartRide(ride.id)}
                                  >
                                    🚗 Iniciar Corrida
                                  </Button>
                                )}
                                {ride.status === "in_progress" && (
                                  <Button
                                    size="lg"
                                    className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                                    onClick={() => handleCompleteRide(ride.id)}
                                  >
                                    ✅ Finalizar Corrida
                                  </Button>
                                )}
                              </div>

                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                onClick={() => router.push(`/ride/tracking/${ride.id}`)}
                              >
                                📍 Ver no Mapa
                              </Button>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))
                  )}

                  {/* Histórico Recente */}
                  {myRides.filter(r => r.status === "completed").length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-xl font-bold mb-4 text-gray-700">📋 Histórico Recente</h3>
                      <div className="grid gap-3">
                        {myRides
                          .filter(r => r.status === "completed")
                          .slice(0, 5)
                          .map((ride) => (
                            <Card key={ride.id} className="border border-gray-200 bg-gray-50">
                              <CardContent className="pt-4 pb-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    {getVehicleIcon(ride.vehicle_type)}
                                    <div>
                                      <p className="text-sm font-medium">{getCategoryName(ride.ride_category_id)}</p>
                                      <p className="text-xs text-gray-500">
                                        {new Date(ride.created_at).toLocaleDateString("pt-BR")}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    {getStatusBadge(ride.status)}
                                    <p className="text-sm font-bold text-green-600 mt-1">
                                      R$ {(ride.final_price || ride.estimated_price || 0).toFixed(2)}
                                    </p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </>
          )}
        </main>
      </div>
    </>
  );
}