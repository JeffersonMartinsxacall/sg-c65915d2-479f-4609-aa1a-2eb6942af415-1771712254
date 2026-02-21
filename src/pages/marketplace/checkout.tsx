import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { marketplaceService } from "@/services/marketplaceService";
import { userService } from "@/services/userService";
import { Loader2, CheckCircle2, CreditCard, Banknote, Truck } from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  
  // Form States
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("credit_card");

  useEffect(() => {
    loadCheckoutData();
  }, []);

  const loadCheckoutData = async () => {
    try {
      setLoading(true);
      const profile = await userService.getCurrentProfile();
      
      if (!profile) {
        router.push("/auth/login?redirect=/marketplace/checkout");
        return;
      }

      setUserId(profile.id);
      
      // Carregar itens do carrinho
      const items = await marketplaceService.cart.getCart(profile.id);
      if (items.length === 0) {
        router.push("/marketplace/cart");
        return;
      }
      setCartItems(items);

      // Preencher endereço se disponível (simulação)
      if (profile.address) {
        setAddress(profile.address); // Assumindo que o profile tem address, senão deixaria vazio
      }

    } catch (error) {
      console.error("Erro ao carregar checkout:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados do checkout.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((acc, item) => {
      const price = item.product_variations?.price || item.products?.price || 0;
      return acc + (price * item.quantity);
    }, 0);
  };

  const handleCheckout = async () => {
    if (!address) {
      toast({
        title: "Endereço obrigatório",
        description: "Por favor, informe o endereço de entrega.",
        variant: "destructive",
      });
      return;
    }

    try {
      setProcessing(true);
      
      // Criar pedido
      // Como podem ser itens de várias lojas, idealmente separaríamos em vários pedidos ou um "Super Pedido"
      // Para este MVP, vamos criar um pedido único simplificado ou agrupado.
      // O orderService.create suporta um pedido simples. Vamos agrupar por loja.
      
      // Agrupar itens por loja
      const itemsByStore = cartItems.reduce((acc: any, item: any) => {
        const storeId = item.products.store_id;
        if (!acc[storeId]) acc[storeId] = [];
        acc[storeId].push(item);
        return acc;
      }, {});

      // Criar um pedido para cada loja (padrão de marketplace)
      for (const storeId of Object.keys(itemsByStore)) {
        const storeItems = itemsByStore[storeId];
        const subtotal = storeItems.reduce((acc: number, item: any) => {
          const price = item.product_variations?.price || item.products?.price || 0;
          return acc + (price * item.quantity);
        }, 0);

        const orderItems = storeItems.map((item: any) => ({
          productId: item.product_id,
          name: item.products.name + (item.product_variations ? ` - ${item.product_variations.name}` : ""),
          quantity: item.quantity,
          price: item.product_variations?.price || item.products?.price || 0
        }));

        await marketplaceService.orders.create({
          customerId: userId!,
          storeId: storeId,
          items: orderItems,
          deliveryAddress: address,
          subtotal: subtotal,
          deliveryFee: 0, // Grátis por enquanto
          total: subtotal,
          paymentMethod: paymentMethod,
          serviceType: 'ecommerce',
          cityId: storeItems[0].products.stores.city_id || userId // Fallback
        });
      }

      toast({
        title: "Pedido realizado!",
        description: "Seu pedido foi processado com sucesso.",
      });

      router.push("/marketplace/success"); // Página de sucesso (pode ser dashboard de pedidos)

    } catch (error) {
      console.error("Erro ao processar pedido:", error);
      toast({
        title: "Erro no pedido",
        description: "Houve um problema ao processar seu pedido. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEO title="Finalizar Compra - Marketplace" />
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-8">Finalizar Compra</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-6">
            {/* Endereço */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Endereço de Entrega
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="address">Endereço Completo</Label>
                    <Input
                      id="address"
                      placeholder="Rua, Número, Bairro, Cidade - Estado, CEP"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pagamento */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Forma de Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                  <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="credit_card" id="credit_card" />
                    <Label htmlFor="credit_card" className="flex-1 cursor-pointer flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Cartão de Crédito
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="pix" id="pix" />
                    <Label htmlFor="pix" className="flex-1 cursor-pointer flex items-center gap-2">
                      <div className="w-4 h-4 font-bold text-xs flex items-center justify-center border rounded">P</div>
                      PIX (Aprovação Imediata)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="boleto" id="boleto" />
                    <Label htmlFor="boleto" className="flex-1 cursor-pointer flex items-center gap-2">
                      <Banknote className="w-4 h-4" />
                      Boleto Bancário
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Resumo */}
          <div className="w-full lg:w-96">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Resumo do Pedido</h3>
                
                <div className="space-y-2 mb-6 text-sm">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span className="line-clamp-1 flex-1 pr-4">
                        {item.quantity}x {item.products.name}
                      </span>
                      <span>
                        R$ {((item.product_variations?.price || item.products.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>R$ {calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Frete</span>
                    <span className="text-green-600">Grátis</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>R$ {calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                <Button 
                  className="w-full py-6 text-lg" 
                  onClick={handleCheckout}
                  disabled={processing}
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      Confirmar Pedido
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}