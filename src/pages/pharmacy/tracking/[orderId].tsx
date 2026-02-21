import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { pharmacyService } from "@/services/pharmacyService";
import { supabase } from "@/integrations/supabase/client";
import { 
  CheckCircle2, 
  Clock, 
  Package, 
  Truck, 
  MapPin, 
  Phone, 
  MessageSquare,
  FileText
} from "lucide-react";
import { motion } from "framer-motion";

const STEPS = [
  { id: "pending_payment", label: "Aguardando Pagamento", icon: Clock },
  { id: "pending_prescription", label: "Validando Receita", icon: FileText },
  { id: "approved", label: "Aprovado", icon: CheckCircle2 },
  { id: "preparing", label: "Separando", icon: Package },
  { id: "out_for_delivery", label: "Em Rota", icon: Truck },
  { id: "delivered", label: "Entregue", icon: MapPin },
];

export default function PharmacyOrderTracking() {
  const router = useRouter();
  const { orderId } = router.query;
  const { toast } = useToast();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      loadOrder();
      subscribeToUpdates();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const data = await pharmacyService.getOrder(orderId as string);
      if (data) {
        setOrder(data);
      }
    } catch (error) {
      console.error("Error loading order:", error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToUpdates = () => {
    const channel = supabase
      .channel('pharmacy_order_updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'pharmacy_orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          setOrder(payload.new);
          toast({
            title: "Status atualizado",
            description: `Novo status: ${getStatusLabel(payload.new.status)}`,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending_payment: "Aguardando Pagamento",
      pending_prescription: "Analisando Receita",
      approved: "Pedido Aprovado",
      preparing: "Em Separação",
      ready: "Pronto para Entrega",
      out_for_delivery: "Saiu para Entrega",
      delivered: "Entregue",
      cancelled: "Cancelado",
      rejected: "Recusado"
    };
    return labels[status] || status;
  };

  const getCurrentStepIndex = () => {
    if (!order) return 0;
    // Mapeamento simplificado para a barra de progresso
    if (order.status === "delivered") return 5;
    if (order.status === "out_for_delivery") return 4;
    if (order.status === "preparing" || order.status === "ready") return 3;
    if (order.status === "approved") return 2;
    if (order.status === "pending_prescription") return 1;
    return 0;
  };

  if (loading) return <div>Carregando...</div>;
  if (!order) return <div>Pedido não encontrado</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Pedido #{order.order_number}</h1>
              <p className="text-gray-500">
                Realizado em {new Date(order.created_at).toLocaleDateString('pt-BR')} às {new Date(order.created_at).toLocaleTimeString('pt-BR')}
              </p>
            </div>
            <Badge className={
              order.status === 'delivered' ? 'bg-green-500' :
              order.status === 'cancelled' ? 'bg-red-500' :
              'bg-blue-500'
            }>
              {getStatusLabel(order.status)}
            </Badge>
          </div>

          {/* Progress Bar */}
          <Card>
            <CardContent className="p-6">
              <div className="relative mb-8">
                <Progress value={(getCurrentStepIndex() / 5) * 100} className="h-2" />
                <div className="absolute top-0 left-0 w-full flex justify-between -mt-2">
                  {STEPS.map((step, idx) => {
                    const isActive = idx <= getCurrentStepIndex();
                    return (
                      <div key={step.id} className="flex flex-col items-center">
                        <div className={`
                          w-6 h-6 rounded-full flex items-center justify-center text-xs
                          ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}
                        `}>
                          <step.icon className="h-3 w-3" />
                        </div>
                        <span className={`text-xs mt-2 ${isActive ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {order.status === "pending_prescription" && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6 flex gap-3">
                  <FileText className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-yellow-900">Análise de Receita em Andamento</h4>
                    <p className="text-sm text-yellow-800">
                      Um farmacêutico está analisando sua receita digital. Isso geralmente leva menos de 10 minutos.
                      Você será notificado assim que for aprovada.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle>Itens do Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b last:border-0">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">{item.quantity}x R$ {item.price.toFixed(2)}</p>
                    </div>
                    <p className="font-semibold">R$ {(item.quantity * item.price).toFixed(2)}</p>
                  </div>
                ))}
                
                <div className="pt-4 flex justify-between items-center font-bold text-lg">
                  <span>Total</span>
                  <span>R$ {order.total_amount.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Endereço de Entrega
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">{order.delivery_address}</p>
                {order.special_instructions && (
                  <p className="text-sm text-gray-500 mt-2">
                    Obs: {order.special_instructions}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  Entregador
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.driver_id ? (
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <Truck className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium">Motorista atribuído</p>
                      <div className="flex gap-2 mt-1">
                        <Button size="sm" variant="outline" className="h-8">
                          <Phone className="h-3 w-3 mr-1" /> Ligar
                        </Button>
                        <Button size="sm" variant="outline" className="h-8">
                          <MessageSquare className="h-3 w-3 mr-1" /> Chat
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">
                    Um entregador será atribuído assim que o pedido estiver pronto.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => router.push("/pharmacy")}
          >
            Voltar para a Farmácia
          </Button>

        </div>
      </main>
    </div>
  );
}