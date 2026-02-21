import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { foodService } from "@/services/foodService";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { 
  Bike,
  DollarSign,
  Package,
  Star,
  MapPin,
  Phone,
  CheckCircle,
  Navigation,
  TrendingUp,
  Clock
} from "lucide-react";

type FoodOrder = {
  id: string;
  order_number: string;
  restaurant_id: string;
  customer_id: string;
  items: any[];
  total: number;
  delivery_address: string;
  delivery_instructions?: string;
  status: string;
  created_at: string;
  restaurants?: {
    name: string;
    address?: string | null;
    phone?: string | null;
  } | null;
  profiles?: {
    full_name?: string | null;
    phone?: string | null;
  } | null;
};

type Stats = {
  todayEarnings: number;
  todayDeliveries: number;
  avgRating: number;
  activeDeliveries: number;
};

export default function DriverDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false);
  const [stats, setStats] = useState<Stats>({ todayEarnings: 0, todayDeliveries: 0, avgRating: 0, activeDeliveries: 0 });
  const [availableOrders, setAvailableOrders] = useState<FoodOrder[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<FoodOrder[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [activeTab, setActiveTab] = useState("available");

  useEffect(() => {
    loadDriverData();
  }, []);

  useEffect(() => {
    if (userId) {
      loadAvailableOrders();
      loadMyDeliveries();
      subscribeToOrders();
    }
  }, [userId]);

  async function loadDriverData() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/");
        return;
      }

      setUserId(session.user.id);
      await loadStats(session.user.id);
    } catch (error) {
      console.error("Error loading driver data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats(driverId: string) {
    try {
      // Buscar entregas de hoje
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: todayDeliveries } = await supabase
        .from("food_orders")
        .select("total, status")
        .eq("driver_id", driverId)
        .gte("created_at", today.toISOString())
        .eq("status", "delivered");

      // Assumindo taxa de entrega de R$ 5 por entrega
      const todayEarnings = (todayDeliveries?.length || 0) * 5;
      const todayDeliveriesCount = todayDeliveries?.length || 0;

      // Buscar entregas ativas
      const { data: activeDeliveries } = await supabase
        .from("food_orders")
        .select("id")
        .eq("driver_id", driverId)
        .in("status", ["picked_up"]);

      setStats({
        todayEarnings,
        todayDeliveries: todayDeliveriesCount,
        avgRating: 4.8, // Mock - seria calculado de avaliações
        activeDeliveries: activeDeliveries?.length || 0,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  }

  async function loadAvailableOrders() {
    try {
      const ordersData = await foodService.getAvailableDeliveries() as any;
      const rawOrders = (Array.isArray(ordersData) ? ordersData : []);
      
      const typedOrders: FoodOrder[] = [];
      // @ts-expect-error - Suppress deep type instantiation error from Supabase types
      for (const order of rawOrders) {
        typedOrders.push({
          id: order.id,
          order_number: order.order_number,
          restaurant_id: order.restaurant_id,
          customer_id: order.customer_id,
          items: Array.isArray(order.items) ? order.items : [],
          total: order.total,
          delivery_address: order.delivery_address,
          delivery_instructions: order.delivery_instructions,
          status: order.status,
          created_at: order.created_at,
          restaurants: Array.isArray(order.restaurants) ? order.restaurants[0] : order.restaurants,
          profiles: Array.isArray(order.profiles) ? order.profiles[0] : order.profiles
        });
      }
      
      setAvailableOrders(typedOrders);
    } catch (error) {
      console.error("Error loading available orders:", error);
    }
  }

  async function loadMyDeliveries() {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from("food_orders")
        .select(`
          *,
          restaurants(name, address, phone),
          profiles(full_name, phone)
        `)
        .eq("driver_id", userId)
        .in("status", ["picked_up"])
        .order("created_at", { ascending: false });

      if (error) throw error;

      const rawOrders = (data || []);
      
      const typedOrders: FoodOrder[] = [];
      // @ts-expect-error - Suppress deep type instantiation error from Supabase types
      for (const order of rawOrders) {
        typedOrders.push({
          id: order.id,
          order_number: order.order_number,
          restaurant_id: order.restaurant_id,
          customer_id: order.customer_id,
          items: Array.isArray(order.items) ? order.items : [],
          total: order.total,
          delivery_address: order.delivery_address,
          delivery_instructions: order.delivery_instructions,
          status: order.status,
          created_at: order.created_at,
          restaurants: Array.isArray(order.restaurants) ? order.restaurants[0] : order.restaurants,
          profiles: Array.isArray(order.profiles) ? order.profiles[0] : order.profiles
        });
      }

      setMyDeliveries(typedOrders);
    } catch (error) {
      console.error("Error loading my deliveries:", error);
    }
  }

  function subscribeToOrders() {
    const channel = supabase
      .channel("driver-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "food_orders",
          filter: `status=eq.ready`,
        },
        () => {
          loadAvailableOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function handleAcceptOrder(orderId: string) {
    if (!userId) return;

    try {
      await foodService.assignDeliveryDriver(orderId, userId);
      await foodService.updateOrderStatus(orderId, "picked_up");

      toast({
        title: "Sucesso",
        description: "Pedido aceito! Dirija-se ao restaurante.",
      });

      loadAvailableOrders();
      loadMyDeliveries();
      loadStats(userId);
    } catch (error) {
      console.error("Error accepting order:", error);
      toast({
        title: "Erro",
        description: "Não foi possível aceitar o pedido",
        variant: "destructive",
      });
    }
  }

  async function handleCompleteDelivery(orderId: string) {
    try {
      await foodService.updateOrderStatus(orderId, "delivered");

      toast({
        title: "✅ Entrega Concluída!",
        description: "Parabéns pela entrega!",
      });

      loadMyDeliveries();
      loadStats(userId);
    } catch (error) {
      console.error("Error completing delivery:", error);
      toast({
        title: "Erro",
        description: "Não foi possível finalizar a entrega",
        variant: "destructive",
      });
    }
  }

  function getStatusBadge(status: string) {
    const variants: Record<string, { color: string; label: string }> = {
      ready: { color: "bg-orange-500", label: "Pronto" },
      picked_up: { color: "bg-indigo-500", label: "A Caminho" },
      delivered: { color: "bg-green-500", label: "Entregue" },
    };

    const info = variants[status] || { color: "bg-gray-500", label: status };
    return (
      <Badge className={`${info.color} text-white`}>
        {info.label}
      </Badge>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO title="Dashboard do Entregador" />
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                  <Bike className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-gray-900">Painel do Entregador</h1>
                  <p className="text-gray-600">Gerencie suas entregas</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">
                    {isOnline ? "🟢 Online" : "🔴 Offline"}
                  </span>
                  <Switch checked={isOnline} onCheckedChange={setIsOnline} />
                </div>
                <Button variant="outline" onClick={() => router.push("/")}>
                  Voltar ao App
                </Button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Ganhos Hoje</p>
                      <p className="text-2xl font-bold text-green-600">
                        R$ {stats.todayEarnings.toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Entregas Hoje</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {stats.todayDeliveries}
                      </p>
                    </div>
                    <Package className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Avaliação</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {stats.avgRating.toFixed(1)} ⭐
                      </p>
                    </div>
                    <Star className="w-8 h-8 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Em Andamento</p>
                      <p className="text-2xl font-bold text-indigo-600">
                        {stats.activeDeliveries}
                      </p>
                    </div>
                    <Bike className="w-8 h-8 text-indigo-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="available">
                <Package className="w-4 h-4 mr-2" />
                Disponíveis ({availableOrders.length})
              </TabsTrigger>
              <TabsTrigger value="active">
                <Bike className="w-4 h-4 mr-2" />
                Minhas Entregas ({myDeliveries.length})
              </TabsTrigger>
              <TabsTrigger value="earnings">
                <TrendingUp className="w-4 h-4 mr-2" />
                Ganhos
              </TabsTrigger>
            </TabsList>

            {/* Pedidos Disponíveis */}
            <TabsContent value="available">
              <Card>
                <CardHeader>
                  <CardTitle>Pedidos Prontos para Entrega</CardTitle>
                  <CardDescription>
                    Aceite pedidos e comece a entregar
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!isOnline ? (
                    <div className="text-center py-12">
                      <Bike className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">Você está offline</p>
                      <p className="text-sm text-gray-500">
                        Ative o status online para ver pedidos disponíveis
                      </p>
                    </div>
                  ) : availableOrders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Nenhum pedido disponível no momento</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {availableOrders.map((order) => (
                        <motion.div
                          key={order.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="border rounded-lg p-4 bg-orange-50"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="font-bold text-lg">#{order.order_number}</p>
                              <p className="text-sm text-gray-600">
                                {order.restaurants?.name || "Restaurante"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date(order.created_at).toLocaleString("pt-BR")}
                              </p>
                            </div>
                            {getStatusBadge(order.status)}
                          </div>

                          <div className="space-y-2 mb-4">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-orange-500 mt-1 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-semibold">Retirar em:</p>
                                <p className="text-sm text-gray-700">
                                  {order.restaurants?.address || "Endereço não disponível"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-start gap-2">
                              <Navigation className="w-4 h-4 text-indigo-500 mt-1 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-semibold">Entregar em:</p>
                                <p className="text-sm text-gray-700">
                                  {order.delivery_address}
                                </p>
                                {order.delivery_instructions && (
                                  <p className="text-xs text-gray-600 italic mt-1">
                                    Obs: {order.delivery_instructions}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t">
                            <p className="text-lg font-bold text-green-600">
                              Ganho: R$ 5,00
                            </p>
                            <Button onClick={() => handleAcceptOrder(order.id)}>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Aceitar Entrega
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Minhas Entregas */}
            <TabsContent value="active">
              <Card>
                <CardHeader>
                  <CardTitle>Entregas em Andamento</CardTitle>
                </CardHeader>
                <CardContent>
                  {myDeliveries.length === 0 ? (
                    <div className="text-center py-12">
                      <Bike className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Você não tem entregas em andamento</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {myDeliveries.map((order) => (
                        <div
                          key={order.id}
                          className="border rounded-lg p-4 bg-white"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="font-bold text-lg">#{order.order_number}</p>
                              <p className="text-sm text-gray-600">
                                {order.restaurants?.name}
                              </p>
                            </div>
                            {getStatusBadge(order.status)}
                          </div>

                          <div className="space-y-2 mb-4">
                            <div className="flex items-start gap-2">
                              <Navigation className="w-4 h-4 text-indigo-500 mt-1" />
                              <div>
                                <p className="text-sm font-semibold">Entregar em:</p>
                                <p className="text-sm text-gray-700">
                                  {order.delivery_address}
                                </p>
                              </div>
                            </div>

                            {order.profiles?.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-green-500" />
                                <p className="text-sm text-gray-700">
                                  Cliente: {order.profiles.full_name} - {order.profiles.phone}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t">
                            <p className="text-lg font-bold text-green-600">
                              R$ {order.total.toFixed(2)}
                            </p>
                            <div className="flex gap-2">
                              {order.profiles?.phone && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.open(`tel:${order.profiles?.phone}`)}
                                >
                                  <Phone className="w-4 h-4 mr-1" />
                                  Ligar
                                </Button>
                              )}
                              <Button
                                size="sm"
                                onClick={() => handleCompleteDelivery(order.id)}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Finalizar Entrega
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Ganhos */}
            <TabsContent value="earnings">
              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Ganhos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Relatórios de ganhos em breve...</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}