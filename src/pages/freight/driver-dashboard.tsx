import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Package, TrendingUp, Star, Truck, CheckCircle, Clock, MapPin, DollarSign, ArrowLeft, Calendar, Weight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { freightService } from "@/services/freightService";
import { authService } from "@/services/authService";
import { motion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";

type FreightRequest = Database["public"]["Tables"]["freight_requests"]["Row"];
type VehicleType = Database["public"]["Enums"]["vehicle_type"];

export default function FreightDriverDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedVehicleType, setSelectedVehicleType] = useState<VehicleType | null>(null);
  const [availableFreights, setAvailableFreights] = useState<FreightRequest[]>([]);
  const [myFreights, setMyFreights] = useState<FreightRequest[]>([]);
  const [stats, setStats] = useState({
    todayEarnings: 0,
    todayDeliveries: 0,
    rating: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (selectedVehicleType) {
      loadData();
      const interval = setInterval(loadData, 15000); // Atualiza a cada 15s
      return () => clearInterval(interval);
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
    setIsLoading(false);
  }

  async function loadData() {
    if (!userId || !selectedVehicleType) return;

    // Carregar fretes disponíveis
    const available = await freightService.getAvailableFreights(selectedVehicleType);
    setAvailableFreights(available);

    // Carregar meus fretes
    const mine = await freightService.getDriverFreights(userId);
    setMyFreights(mine);

    // Calcular estatísticas do dia
    const today = new Date().toISOString().split('T')[0];
    const todayFreights = mine.filter(f => 
      f.created_at.startsWith(today) && f.status === 'completed'
    );
    
    const earnings = todayFreights.reduce((sum, f) => sum + (f.final_price || f.estimated_price), 0);
    
    setStats({
      todayEarnings: earnings,
      todayDeliveries: todayFreights.length,
      rating: 4.8 // TODO: Buscar rating real do perfil
    });
  }

  async function handleAcceptFreight(freightId: string) {
    if (!userId) return;

    const success = await freightService.acceptFreight(freightId, userId);
    if (success) {
      toast({
        title: "✅ Frete aceito!",
        description: "O cliente foi notificado",
      });
      loadData();
    } else {
      toast({
        title: "Erro ao aceitar frete",
        description: "Tente novamente",
        variant: "destructive",
      });
    }
  }

  async function handleStartFreight(freightId: string) {
    const success = await freightService.updateFreightStatus(freightId, "in_progress");
    if (success) {
      toast({
        title: "🚚 Frete iniciado!",
        description: "Boa viagem!",
      });
      loadData();
    }
  }

  async function handleCompleteFreight(freightId: string) {
    const success = await freightService.updateFreightStatus(freightId, "completed");
    if (success) {
      toast({
        title: "✅ Frete finalizado!",
        description: "Pagamento processado",
      });
      loadData();
    }
  }

  function getVehicleIcon(type: VehicleType) {
    return <Truck className="w-12 h-12" />;
  }

  function getVehicleColor(type: VehicleType) {
    if (type === "motorcycle") return "from-orange-500 to-red-500";
    if (type === "van") return "from-blue-500 to-cyan-500";
    if (type === "truck" || type === "small_truck") return "from-green-500 to-emerald-500";
    return "from-gray-500 to-gray-700";
  }

  function getFreightTypeLabel(type: string) {
    const labels: Record<string, string> = {
      package: "Pacote",
      furniture: "Móveis",
      appliance: "Eletrodoméstico",
      small_move: "Mudança Pequena",
      medium_move: "Mudança Média",
      large_move: "Mudança Grande",
      construction: "Material de Construção",
      other: "Outro"
    };
    return labels[type] || type;
  }

  function getStatusBadge(status: string) {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      requested: { label: "Aguardando", variant: "secondary" },
      accepted: { label: "Aceito", variant: "default" },
      in_progress: { label: "Em Andamento", variant: "default" },
      completed: { label: "Finalizado", variant: "outline" },
      cancelled: { label: "Cancelado", variant: "destructive" }
    };
    const config = variants[status] || { label: status, variant: "outline" };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  // Seleção de tipo de veículo
  if (!selectedVehicleType) {
    return (
      <>
        <Head>
          <title>Painel do Motorista - Frete - Gojek</title>
        </Head>

        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
          <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    Painel do Motorista - Frete
                  </h1>
                  <p className="text-sm text-gray-600">Selecione seu tipo de veículo</p>
                </div>
              </div>
            </div>
          </header>

          <main className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid md:grid-cols-2 gap-6"
              >
                {[
                  { type: "motorcycle" as VehicleType, label: "Moto", desc: "Pacotes até 50kg", icon: "🏍️" },
                  { type: "van" as VehicleType, label: "Van", desc: "Até 1 tonelada", icon: "🚐" },
                  { type: "small_truck" as VehicleType, label: "Caminhão Pequeno", desc: "Até 3 toneladas", icon: "🚚" },
                  { type: "truck" as VehicleType, label: "Caminhão", desc: "Até 5 toneladas", icon: "🚛" }
                ].map((vehicle) => (
                  <Card
                    key={vehicle.type}
                    className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-green-400"
                    onClick={() => setSelectedVehicleType(vehicle.type)}
                  >
                    <CardHeader>
                      <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${getVehicleColor(vehicle.type)} flex items-center justify-center text-white text-4xl mb-4`}>
                        {vehicle.icon}
                      </div>
                      <CardTitle className="text-center text-xl">{vehicle.label}</CardTitle>
                      <CardDescription className="text-center">{vehicle.desc}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
                        Selecionar {vehicle.label}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </motion.div>
            </div>
          </main>
        </div>
      </>
    );
  }

  // Dashboard Principal
  return (
    <>
      <Head>
        <title>Painel do Motorista - Frete - Gojek</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    Painel do Motorista - Frete
                  </h1>
                  <p className="text-sm text-gray-600">Gerencie seus fretes</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => setSelectedVehicleType(null)}>
                Trocar Veículo
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="border-2 border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Ganhos Hoje</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      R$ {stats.todayEarnings.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-blue-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Entregas Hoje</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Package className="w-8 h-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold text-blue-600">{stats.todayDeliveries}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-yellow-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Avaliação</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Star className="w-8 h-8 text-yellow-600 fill-yellow-600" />
                  <div>
                    <p className="text-2xl font-bold text-yellow-600">{stats.rating}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-600">Veículo Ativo</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Truck className="w-8 h-8 text-purple-600" />
                  <div>
                    <p className="text-lg font-bold text-purple-600">
                      {selectedVehicleType === "motorcycle" && "Moto"}
                      {selectedVehicleType === "van" && "Van"}
                      {selectedVehicleType === "small_truck" && "Caminhão Pequeno"}
                      {selectedVehicleType === "truck" && "Caminhão"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="available" className="space-y-6">
            <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-2">
              <TabsTrigger value="available">
                Disponíveis ({availableFreights.length})
              </TabsTrigger>
              <TabsTrigger value="mine">
                Meus Fretes ({myFreights.length})
              </TabsTrigger>
            </TabsList>

            {/* Tab: Fretes Disponíveis */}
            <TabsContent value="available" className="space-y-4">
              {availableFreights.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 font-medium">Nenhum frete disponível</p>
                    <p className="text-sm text-gray-500">Aguarde novos pedidos</p>
                  </CardContent>
                </Card>
              ) : (
                availableFreights.map((freight) => (
                  <motion.div
                    key={freight.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Card className="border-2 hover:border-green-400 transition-all">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getVehicleColor(freight.vehicle_type)} flex items-center justify-center text-white`}>
                              {getVehicleIcon(freight.vehicle_type)}
                            </div>
                            <div>
                              <CardTitle className="text-lg">
                                {getFreightTypeLabel(freight.freight_type)}
                              </CardTitle>
                              <CardDescription className="flex items-center gap-2 mt-1">
                                {getStatusBadge(freight.status)}
                                <span className="text-xs">
                                  {new Date(freight.created_at).toLocaleString()}
                                </span>
                              </CardDescription>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-green-600">
                              R$ {freight.estimated_price.toFixed(2)}
                            </p>
                            <p className="text-xs text-gray-500">{freight.estimated_distance.toFixed(1)} km</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <div className="flex items-start gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-green-600 mt-1" />
                              <div>
                                <p className="text-xs text-gray-500">Origem</p>
                                <p className="text-sm font-medium">{freight.pickup_address}</p>
                              </div>
                            </div>
                          </div>
                          <div>
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-red-600 mt-1" />
                              <div>
                                <p className="text-xs text-gray-500">Destino</p>
                                <p className="text-sm font-medium">{freight.dropoff_address}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {freight.description && (
                          <div className="bg-gray-50 rounded-lg p-3">
                            <p className="text-xs text-gray-500 mb-1">Descrição:</p>
                            <p className="text-sm">{freight.description}</p>
                          </div>
                        )}

                        <div className="flex gap-2 text-sm">
                          {freight.total_weight && (
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Weight className="w-3 h-3" />
                              {freight.total_weight}kg
                            </Badge>
                          )}
                          {freight.helpers_count > 0 && (
                            <Badge variant="outline">
                              {freight.helpers_count} ajudante(s)
                            </Badge>
                          )}
                          {freight.needs_assembly && (
                            <Badge variant="outline">Montagem necessária</Badge>
                          )}
                        </div>

                        <Button
                          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                          onClick={() => handleAcceptFreight(freight.id)}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Aceitar Frete
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </TabsContent>

            {/* Tab: Meus Fretes */}
            <TabsContent value="mine" className="space-y-4">
              {myFreights.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 font-medium">Nenhum frete ativo</p>
                  </CardContent>
                </Card>
              ) : (
                myFreights.map((freight) => (
                  <Card key={freight.id} className="border-2">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            {getFreightTypeLabel(freight.freight_type)}
                            {getStatusBadge(freight.status)}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(freight.created_at).toLocaleString()}
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            R$ {(freight.final_price || freight.estimated_price).toFixed(2)}
                          </p>
                          <p className="text-xs text-gray-500">{freight.estimated_distance.toFixed(1)} km</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-green-600 mt-1" />
                          <div>
                            <p className="text-xs text-gray-500">Origem</p>
                            <p className="text-sm font-medium">{freight.pickup_address}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-red-600 mt-1" />
                          <div>
                            <p className="text-xs text-gray-500">Destino</p>
                            <p className="text-sm font-medium">{freight.dropoff_address}</p>
                          </div>
                        </div>
                      </div>

                      {freight.status === "accepted" && (
                        <Button
                          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
                          onClick={() => handleStartFreight(freight.id)}
                        >
                          <Clock className="w-4 h-4 mr-2" />
                          Iniciar Frete
                        </Button>
                      )}

                      {freight.status === "in_progress" && (
                        <Button
                          className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                          onClick={() => handleCompleteFreight(freight.id)}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Finalizar Frete
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
}