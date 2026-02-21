import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { pharmacyService } from "@/services/pharmacyService";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { 
  Truck, 
  MapPin, 
  Package, 
  Clock, 
  Navigation,
  CheckCircle2,
  Phone
} from "lucide-react";

export default function PharmacyDriverDashboard() {
  const [activeTab, setActiveTab] = useState("available");
  const [availableOrders, setAvailableOrders] = useState<any[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
    subscribeToUpdates();
  }, []);

  const loadData = async () => {
    // Em um cenário real, filtraríamos por localização/região
    const allPending = await pharmacyService.getPendingOrders();
    // Filtra apenas pedidos prontos para entrega (status 'preparing' ou 'ready_pickup')
    // Nota: 'preparing' aqui simulando que já pode ser atribuído para otimizar rota
    setAvailableOrders(allPending.filter(o => o.status === 'preparing' || o.status === 'ready_pickup'));

    // Carregar minhas entregas
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      // TODO: Implementar filtro por driver_id no service
      // Por enquanto, mock ou lógica no frontend se trouxesse tudo
    }
  };

  const subscribeToUpdates = () => {
    const channel = supabase
      .channel('driver_dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pharmacy_orders' }, () => loadData())
      .subscribe();

    return () => supabase.removeChannel(channel);
  };

  const handleAcceptDelivery = async (orderId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({ title: "Faça login para aceitar", variant: "destructive" });
        return;
      }

      await pharmacyService.assignDriver(orderId, user.id);
      toast({ title: "Entrega aceita!", description: "Dirija-se à farmácia para retirada." });
      loadData();
    } catch (error) {
      toast({ title: "Erro ao aceitar entrega", variant: "destructive" });
    }
  };

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      await pharmacyService.updateOrderStatus(orderId, status);
      toast({ title: "Status atualizado" });
      loadData();
    } catch (error) {
      toast({ title: "Erro ao atualizar", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Painel do Entregador - Farmácia</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6 w-full justify-start">
            <TabsTrigger value="available" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Entregas Disponíveis
              {availableOrders.length > 0 && (
                <Badge className="ml-2 bg-green-500">{availableOrders.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="active" className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Em Andamento
              {myDeliveries.length > 0 && (
                <Badge className="ml-2 bg-blue-500">{myDeliveries.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="available">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {availableOrders.length === 0 ? (
                <div className="col-span-full text-center py-12 bg-white rounded-lg border border-dashed">
                  <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Nenhuma entrega disponível na sua região no momento.</p>
                </div>
              ) : (
                availableOrders.map((order) => (
                  <Card key={order.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="mb-2">
                          #{order.order_number}
                        </Badge>
                        <span className="text-green-600 font-bold">R$ 12,00</span>
                      </div>
                      <CardTitle className="text-lg">Entrega de Farmácia</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 mb-4">
                        <div className="flex items-start gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-900">Retirada: Farmácia Central</p>
                            <p className="text-gray-500">Av. Principal, 1000</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-green-500 mt-0.5" />
                          <div>
                            <p className="font-medium text-gray-900">Entrega</p>
                            <p className="text-gray-500 line-clamp-2">{order.delivery_address}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                          <Clock className="h-3 w-3" />
                          Distância estimada: 3.5km
                        </div>
                      </div>

                      <Button 
                        className="w-full bg-green-600 hover:bg-green-700"
                        onClick={() => handleAcceptDelivery(order.id)}
                      >
                        Aceitar Entrega
                      </Button>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="active">
            <div className="text-center py-12">
              <p className="text-gray-500">Você não tem entregas ativas no momento.</p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}