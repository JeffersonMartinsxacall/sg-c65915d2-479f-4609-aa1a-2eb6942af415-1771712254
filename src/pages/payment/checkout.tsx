import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { motion } from "framer-motion";
import { CreditCard, Wallet, QrCode, FileText, ChevronRight, Lock, ArrowLeft } from "lucide-react";
import { userService } from "@/services/userService";
import { paymentService } from "@/services/paymentService";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type PaymentMethod = Database["public"]["Tables"]["payment_methods"]["Row"];

export default function Checkout() {
  const router = useRouter();
  const { amount, rideId, orderId, description } = router.query;
  const { toast } = useToast();
  
  const [user, setUser] = useState<Profile | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string>("card");
  const [selectedGateway, setSelectedGateway] = useState<string>("stripe");
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  // Card details
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const profile = await userService.getCurrentProfile();
    if (!profile) {
      router.push("/");
      return;
    }
    setUser(profile);
    loadPaymentMethods(profile.id);
    loadWalletBalance(profile.id);
  }

  async function loadPaymentMethods(userId: string) {
    const methods = await paymentService.paymentMethods.list(userId);
    setPaymentMethods(methods);
  }

  async function loadWalletBalance(userId: string) {
    const balance = await paymentService.wallet.getBalance(userId);
    setWalletBalance(balance);
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !amount) return;

    setIsLoading(true);

    try {
      const paymentAmount = parseFloat(amount as string);

      // Process payment
      const { transaction } = await paymentService.processor.processPayment({
        userId: user.id,
        amount: paymentAmount,
        paymentMethodId: selectedMethod === "wallet" ? undefined : selectedMethod,
        useWallet: selectedMethod === "wallet",
        description: `Pagamento do pedido #${orderId || "N/A"}`,
        relatedType: "order",
        relatedId: (orderId as string) || "temp-id",
      });

      toast({
        title: "Pagamento processado! 💳",
        description: "Sua transação foi concluída com sucesso",
      });
      router.push("/payment/success");
    } catch (error: any) {
      toast({
        title: "Erro no pagamento",
        description: error.message || "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const paymentAmount = amount ? parseFloat(amount as string) : 0;

  return (
    <>
      <SEO
        title="Pagamento - Gojek"
        description="Finalize seu pagamento de forma segura"
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />

        <main className="container max-w-2xl pb-24 pt-6 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>

            <div className="mb-6">
              <h1 className="text-3xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Finalizar Pagamento
              </h1>
              <p className="text-slate-600 mt-2">{description || "Complete sua transação"}</p>
            </div>

            {/* Payment Amount */}
            <Card className="rounded-3xl shadow-xl border-0 overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-8 text-white text-center">
                <p className="text-sm opacity-90 mb-2">Valor a pagar</p>
                <p className="text-5xl font-black">R$ {paymentAmount.toFixed(2)}</p>
              </div>
            </Card>

            {/* Payment Methods */}
            <Card className="rounded-3xl shadow-lg border-0 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Lock className="w-5 h-5 text-emerald-600" />
                  Método de Pagamento
                </CardTitle>
              </CardHeader>

              <CardContent className="p-6">
                <form onSubmit={handlePayment} className="space-y-6">
                  <Tabs defaultValue="card" onValueChange={setSelectedMethod}>
                    <TabsList className="grid w-full grid-cols-4 rounded-2xl p-1 bg-slate-100">
                      <TabsTrigger value="card" className="rounded-xl">
                        <CreditCard className="w-4 h-4 mr-2" />
                        Cartão
                      </TabsTrigger>
                      <TabsTrigger value="pix" className="rounded-xl">
                        <QrCode className="w-4 h-4 mr-2" />
                        PIX
                      </TabsTrigger>
                      <TabsTrigger value="wallet" className="rounded-xl">
                        <Wallet className="w-4 h-4 mr-2" />
                        Carteira
                      </TabsTrigger>
                      <TabsTrigger value="boleto" className="rounded-xl">
                        <FileText className="w-4 h-4 mr-2" />
                        Boleto
                      </TabsTrigger>
                    </TabsList>

                    {/* Card Payment */}
                    <TabsContent value="card" className="mt-6 space-y-4">
                      <div>
                        <Label className="text-sm font-bold text-slate-700">Gateway</Label>
                        <RadioGroup value={selectedGateway} onValueChange={setSelectedGateway} className="mt-2 space-y-2">
                          <div className="flex items-center space-x-2 p-3 border-2 rounded-xl hover:border-blue-300">
                            <RadioGroupItem value="stripe" id="stripe" />
                            <Label htmlFor="stripe" className="flex-1 cursor-pointer font-medium">
                              Stripe (Internacional)
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2 p-3 border-2 rounded-xl hover:border-blue-300">
                            <RadioGroupItem value="mercadopago" id="mercadopago" />
                            <Label htmlFor="mercadopago" className="flex-1 cursor-pointer font-medium">
                              Mercado Pago
                            </Label>
                          </div>
                          <div className="flex items-center space-x-2 p-3 border-2 rounded-xl hover:border-blue-300">
                            <RadioGroupItem value="asaas" id="asaas" />
                            <Label htmlFor="asaas" className="flex-1 cursor-pointer font-medium">
                              Asaas (Brasil)
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>

                      <div>
                        <Label className="text-sm font-bold text-slate-700">Número do Cartão</Label>
                        <Input
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="0000 0000 0000 0000"
                          className="mt-2 h-12 rounded-2xl"
                          required
                        />
                      </div>

                      <div>
                        <Label className="text-sm font-bold text-slate-700">Nome no Cartão</Label>
                        <Input
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="Nome como está no cartão"
                          className="mt-2 h-12 rounded-2xl"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-bold text-slate-700">Validade</Label>
                          <Input
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/AA"
                            className="mt-2 h-12 rounded-2xl"
                            required
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-bold text-slate-700">CVV</Label>
                          <Input
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="123"
                            className="mt-2 h-12 rounded-2xl"
                            required
                          />
                        </div>
                      </div>
                    </TabsContent>

                    {/* PIX Payment */}
                    <TabsContent value="pix" className="mt-6">
                      <div className="text-center py-8">
                        <QrCode className="w-24 h-24 mx-auto mb-4 text-emerald-600" />
                        <p className="text-slate-600 mb-2">Escolha o gateway para PIX:</p>
                        <RadioGroup value={selectedGateway} onValueChange={setSelectedGateway} className="max-w-sm mx-auto space-y-2">
                          <div className="flex items-center space-x-2 p-3 border-2 rounded-xl">
                            <RadioGroupItem value="mercadopago" id="pix-mp" />
                            <Label htmlFor="pix-mp" className="flex-1 cursor-pointer">Mercado Pago</Label>
                          </div>
                          <div className="flex items-center space-x-2 p-3 border-2 rounded-xl">
                            <RadioGroupItem value="asaas" id="pix-asaas" />
                            <Label htmlFor="pix-asaas" className="flex-1 cursor-pointer">Asaas</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </TabsContent>

                    {/* Wallet Payment */}
                    <TabsContent value="wallet" className="mt-6">
                      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                              <Wallet className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <p className="text-sm text-slate-600 font-medium">Saldo disponível</p>
                              <p className="text-2xl font-black text-purple-600">R$ {walletBalance.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                        {walletBalance < paymentAmount && (
                          <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
                            ⚠️ Saldo insuficiente. Adicione créditos para continuar.
                          </div>
                        )}
                      </div>
                    </TabsContent>

                    {/* Boleto Payment */}
                    <TabsContent value="boleto" className="mt-6">
                      <div className="text-center py-8">
                        <FileText className="w-24 h-24 mx-auto mb-4 text-blue-600" />
                        <p className="text-slate-600">
                          Boleto disponível apenas via Asaas
                        </p>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <Button
                    type="submit"
                    disabled={isLoading || (selectedMethod === "wallet" && walletBalance < paymentAmount)}
                    className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 font-bold text-lg"
                  >
                    {isLoading ? "Processando..." : `Pagar R$ ${paymentAmount.toFixed(2)}`}
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </Button>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Lock className="w-3 h-3" />
                    Pagamento 100% seguro e criptografado
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </>
  );
}