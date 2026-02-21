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
import { orderService } from "@/services/orderService";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Order = Database["public"]["Tables"]["orders"]["Row"];
type ServiceProvider = Database["public"]["Tables"]["service_providers"]["Row"];

export default function ProviderDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<Profile | null>(null);
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    completedRides: 0,
    rating: 5.0,
  });

  useEffect(() => {
    checkProvider();
  }, []);

  useEffect(() => {
    if (provider) {
      loadOrders();
      subscribeToOrders();
    }
  }, [provider]);

  async function checkProvider() {
    const profile = await userService.getCurrentProfile();
    if (!profile || profile.role !== "service_provider") {
      toast({
        title: "Acesso negado",
        description: "Esta área é apenas para prestadores de serviço",
        variant: "destructive",
      });
      router.push("/");
      return;
    }
    setUser(profile);

    const { data: providerData } = await supabase
      .from("service_providers")
      .select("*")
      .eq("user_id", profile.id)
      .single();

    if (providerData) {
      setProvider(providerData as ServiceProvider);
      setIsOnline(providerData.is_available || false);
    }
  }

  async function loadOrders() {
    if (!provider) return;

    const orders = await orderService.getProviderOrders(provider.id);
    setPendingOrders(orders.filter(o => o.status === "pending"));
    setActiveOrders(orders.filter(o => o.status === "confirmed" || o.status === "in_progress"));

    const completed = orders.filter(o => o.status === "completed");
    const totalEarnings = completed.reduce((sum, o) => sum + (o.final_price || o.estimated_price || 0), 0);
    
    setStats({
      totalEarnings,
      completedRides: completed.length,
      rating: provider.rating || 5.0,
    });
  }

  function subscribeToOrders() {
    if (!provider) return;

    const channel = supabase
      .channel("provider-orders")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "orders",
          filter: `service_type=eq.ride-car`,
        },
        () => {
          loadOrders();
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
    if (!provider) return;

    const { error } = await supabase
      .from("service_providers")
      .update({ is_available: checked })
      .eq("id", provider.id);

    if (error) {
      toast({
        title: "Erro ao atualizar status",
        variant: "destructive",
      });
      return;
    }

    setIsOnline(checked);
    toast({
      title: checked ? "Você está online! 🟢" : "Você está offline 🔴",
      description: checked ? "Aguardando novas corridas" : "Não receberá novas corridas",
    });
  }

  async function handleAcceptOrder(orderId: string) {
    if (!provider) return;

    const success = await orderService.assignProvider(orderId, provider.id);
    
    if (success) {
      toast({
        title: "Corrida aceita! 🎉",
        description: "Entre em contato com o passageiro",
      });
      loadOrders();
    } else {
      toast({
        title: "Erro ao aceitar corrida",
        variant: "destructive",
      });
    }
  }

  async function handleCompleteOrder(orderId: string) {
    const success = await orderService.updateOrderStatus(orderId, "completed");
    
    if (success) {
      toast({
        title: "Corrida finalizada! ✅",
        description: "Aguarde a próxima corrida",
      });
      loadOrders();
    }
  }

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

            {/* Pending Orders */}
            {isOnline && pendingOrders.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                  🔔 Novas Corridas Disponíveis
                </h2>
                <div className="space-y-4">
                  <AnimatePresence>
                    {pendingOrders.map((order) => (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        <Card className="rounded-2xl shadow-lg border-0 overflow-hidden">
                          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
                            <div className="flex items-center justify-between">
                              <p className="font-bold">Nova Corrida</p>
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
                                  <p className="font-bold text-slate-800">{order.pickup_location}</p>
                                </div>
                              </div>
                              <div className="flex items-start gap-3">
                                <Navigation className="w-5 h-5 text-purple-600 mt-1" />
                                <div>
                                  <p className="text-xs text-slate-600 font-medium">Destino</p>
                                  <p className="font-bold text-slate-800">{order.delivery_location}</p>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t">
                              <div>
                                <p className="text-xs text-slate-600 font-medium">Preço Estimado</p>
                                <p className="text-xl font-black text-emerald-600">
                                  R$ {order.estimated_price?.toFixed(2)}
                                </p>
                              </div>
                              <Button
                                onClick={() => handleAcceptOrder(order.id)}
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

            {/* Active Orders */}
            {activeOrders.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                  🚗 Corridas em Andamento
                </h2>
                <div className="space-y-4">
                  {activeOrders.map((order) => (
                    <Card key={order.id} className="rounded-2xl shadow-lg border-0">
                      <CardContent className="p-6">
                        <div className="space-y-4 mb-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                                <Car className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="font-bold text-slate-800">
                                  {order.status === "confirmed" ? "Confirmado" : "Em Andamento"}
                                </p>
                                <p className="text-xs text-slate-600">Pedido #{order.id.slice(0, 8)}</p>
                              </div>
                            </div>
                            <Button
                              onClick={() => handleCompleteOrder(order.id)}
                              className="h-10 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold"
                            >
                              Finalizar
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                            <div>
                              <p className="text-xs text-slate-600 font-medium mb-1">Origem</p>
                              <p className="text-sm font-bold text-slate-800">{order.pickup_location}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-600 font-medium mb-1">Destino</p>
                              <p className="text-sm font-bold text-slate-800">{order.delivery_location}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {isOnline && pendingOrders.length === 0 && activeOrders.length === 0 && (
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