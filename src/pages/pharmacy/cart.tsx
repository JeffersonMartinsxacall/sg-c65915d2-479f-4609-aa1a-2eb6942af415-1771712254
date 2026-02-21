import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCart, PharmacyCartItem } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { pharmacyService } from "@/services/pharmacyService";
import { supabase } from "@/integrations/supabase/client";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  FileText,
  MapPin,
  CreditCard,
  ArrowRight,
  Upload
} from "lucide-react";
import { motion } from "framer-motion";

export default function PharmacyCart() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, subtotal, clearCart, cartType } = useCart();
  const { toast } = useToast();

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [notes, setNotes] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [userPrescriptions, setUserPrescriptions] = useState<any[]>([]);
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState<string>("");

  // Filtrar apenas itens de farmácia
  const pharmacyItems = items.filter((item): item is PharmacyCartItem => item.type === "pharmacy");
  const requiresPrescription = pharmacyItems.some(item => item.requiresPrescription);

  useEffect(() => {
    if (requiresPrescription) {
      loadUserPrescriptions();
    }
  }, [requiresPrescription]);

  const loadUserPrescriptions = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const prescriptions = await pharmacyService.getUserPrescriptions(user.id);
      // Filtrar apenas receitas aprovadas e válidas
      const validPrescriptions = prescriptions.filter(p => p.status === "approved");
      setUserPrescriptions(validPrescriptions);
    } catch (error) {
      console.error("Error loading prescriptions:", error);
    }
  };

  const handleCheckout = async () => {
    if (pharmacyItems.length === 0) return;

    if (!deliveryAddress.trim()) {
      toast({
        title: "Endereço obrigatório",
        description: "Por favor, informe o endereço de entrega.",
        variant: "destructive"
      });
      return;
    }

    if (requiresPrescription && !selectedPrescriptionId) {
      toast({
        title: "Receita obrigatória",
        description: "Alguns itens exigem receita médica. Envie uma receita ou selecione uma já aprovada.",
        variant: "destructive"
      });
      return;
    }

    setIsCheckingOut(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Faça login",
          description: "Você precisa estar logado para finalizar o pedido.",
          variant: "destructive"
        });
        return;
      }

      const order = await pharmacyService.createPharmacyOrder({
        items: pharmacyItems.map(item => ({
          medication_id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price
        })),
        prescriptionId: selectedPrescriptionId || undefined,
        deliveryAddress,
        paymentMethod,
        notes,
        pharmacyId: "default-pharmacy-id" // TODO: Implementar seleção de farmácia
      });

      if (order) {
        toast({
          title: "Pedido realizado!",
          description: "Seu pedido foi enviado para a farmácia.",
        });
        clearCart();
        router.push(`/pharmacy/tracking/${order.id}`);
      }
    } catch (error) {
      console.error("Erro ao finalizar pedido:", error);
      toast({
        title: "Erro ao finalizar",
        description: "Não foi possível processar seu pedido. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (cartType === "food") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center max-w-md">
          <ShoppingBag className="mx-auto h-16 w-16 text-gray-300 mb-4" />
          <h2 className="text-xl font-bold mb-2">Você tem itens de comida no carrinho</h2>
          <p className="text-gray-500 mb-6">
            Para ver seus itens de comida, acesse o carrinho de comida.
          </p>
          <Button onClick={() => router.push("/food/cart")}>
            Ir para Carrinho de Comida
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 pb-20">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-6">Seu Carrinho - Farmácia</h1>

        {pharmacyItems.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag className="mx-auto h-16 w-16 text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Carrinho vazio</h2>
            <p className="text-gray-500 mb-6">
              Adicione medicamentos e produtos de higiene.
            </p>
            <Button onClick={() => router.push("/pharmacy")}>
              Explorar Farmácia
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Items List */}
              <Card>
                <CardHeader>
                  <CardTitle>Itens no Carrinho</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {pharmacyItems.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="flex gap-4 p-4 border rounded-lg"
                    >
                      {item.image_url && (
                        <div className="h-20 w-20 rounded-md overflow-hidden flex-shrink-0 bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-medium text-gray-900">{item.name}</h3>
                            {item.activeIngredient && (
                              <p className="text-sm text-gray-500">{item.activeIngredient}</p>
                            )}
                            {item.requiresPrescription && (
                              <div className="flex items-center gap-1 text-xs text-orange-600 mt-1">
                                <FileText className="h-3 w-3" />
                                Receita obrigatória
                              </div>
                            )}
                          </div>
                          <span className="font-semibold">
                            R$ {(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 hover:bg-white rounded-md transition-colors"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-4 w-4 text-gray-600" />
                            </button>
                            <span className="text-sm font-medium w-8 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 hover:bg-white rounded-md transition-colors"
                            >
                              <Plus className="h-4 w-4 text-gray-600" />
                            </button>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>

              {/* Prescription Section */}
              {requiresPrescription && (
                <Card className="border-orange-200 bg-orange-50/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-orange-900">
                      <FileText className="h-5 w-5" />
                      Receita Médica Obrigatória
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {userPrescriptions.length > 0 ? (
                      <div>
                        <Label>Selecione uma receita aprovada:</Label>
                        <RadioGroup value={selectedPrescriptionId} onValueChange={setSelectedPrescriptionId}>
                          {userPrescriptions.map(prescription => (
                            <div key={prescription.id} className="flex items-center space-x-2 p-3 border rounded-lg bg-white">
                              <RadioGroupItem value={prescription.id} id={prescription.id} />
                              <Label htmlFor={prescription.id} className="flex-1 cursor-pointer">
                                <div>
                                  <p className="font-medium">
                                    Receita #{prescription.id.slice(0, 8)}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Enviada em: {new Date(prescription.created_at).toLocaleDateString('pt-BR')}
                                  </p>
                                </div>
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-gray-600 mb-4">
                          Você não possui receitas aprovadas. Envie uma agora para continuar.
                        </p>
                        <Button
                          variant="outline"
                          onClick={() => router.push("/pharmacy/prescription-upload")}
                          className="border-orange-300 hover:bg-orange-100"
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Enviar Receita
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Delivery Address */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Endereço de Entrega
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Rua, número, bairro, complemento..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    rows={3}
                  />
                </CardContent>
              </Card>

              {/* Payment Method */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Forma de Pagamento
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="credit_card" id="credit" />
                      <Label htmlFor="credit">Cartão de Crédito</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="debit_card" id="debit" />
                      <Label htmlFor="debit">Cartão de Débito</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pix" id="pix" />
                      <Label htmlFor="pix">PIX</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="cash" id="cash" />
                      <Label htmlFor="cash">Dinheiro (na entrega)</Label>
                    </div>
                  </RadioGroup>
                </CardContent>
              </Card>

              {/* Notes */}
              <Card>
                <CardHeader>
                  <CardTitle>Observações</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Instruções especiais, horário preferido para entrega, etc."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Resumo do Pedido</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3 text-sm border-b pb-4">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal ({pharmacyItems.length} {pharmacyItems.length === 1 ? 'item' : 'itens'})</span>
                      <span>R$ {subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Taxa de entrega</span>
                      <span>R$ 8,00</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg">Total</span>
                    <span className="font-bold text-xl text-green-600">
                      R$ {(subtotal + 8).toFixed(2)}
                    </span>
                  </div>

                  <Button 
                    className="w-full h-12 text-base bg-green-600 hover:bg-green-700" 
                    onClick={handleCheckout}
                    disabled={isCheckingOut || (requiresPrescription && !selectedPrescriptionId)}
                  >
                    {isCheckingOut ? "Processando..." : (
                      <>
                        Finalizar Pedido
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>

                  {requiresPrescription && !selectedPrescriptionId && (
                    <p className="text-xs text-center text-orange-600">
                      Selecione ou envie uma receita para continuar
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}