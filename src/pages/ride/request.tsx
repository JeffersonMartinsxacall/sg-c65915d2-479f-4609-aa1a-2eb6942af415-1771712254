import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { MapPin, Navigation, Car, Clock, DollarSign, User, Phone } from "lucide-react";
import { userService } from "@/services/userService";
import { orderService } from "@/services/orderService";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type ServiceProvider = Database["public"]["Tables"]["service_providers"]["Row"];

export default function RequestRide() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (origin && destination) {
      calculateEstimatedPrice();
    }
  }, [origin, destination]);

  async function checkUser() {
    const profile = await userService.getCurrentProfile();
    if (!profile) {
      toast({
        title: "Autenticação necessária",
        description: "Faça login para solicitar uma corrida",
        variant: "destructive",
      });
      router.push("/");
      return;
    }
    setUser(profile);
  }

  function calculateEstimatedPrice() {
    const basePrice = 5;
    const pricePerKm = 2.5;
    const estimatedDistance = Math.random() * 10 + 2;
    const price = basePrice + (estimatedDistance * pricePerKm);
    setEstimatedPrice(Math.round(price * 100) / 100);
  }

  async function handleRequestRide(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);

    const orderData = {
      user_id: user.id,
      city_id: "00000000-0000-0000-0000-000000000000", // TODO: Get from user's selected city
      service_type: "ride-car" as const,
      status: "pending" as const,
      pickup_location: origin,
      delivery_location: destination,
      estimated_price: estimatedPrice,
      notes: notes || null,
    };

    const order = await orderService.createOrder(orderData);

    if (order) {
      toast({
        title: "Corrida solicitada! 🚗",
        description: "Procurando motoristas disponíveis...",
      });
      router.push(`/ride/tracking/${order.id}`);
    } else {
      toast({
        title: "Erro ao solicitar corrida",
        description: "Tente novamente em alguns instantes",
        variant: "destructive",
      });
    }

    setIsLoading(false);
  }

  return (
    <>
      <SEO
        title="Solicitar Corrida - GoCar"
        description="Solicite sua corrida de forma rápida e segura"
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <Header
          onLoginClick={() => router.push("/")}
          onCitySelect={() => {}}
        />

        <main className="container max-w-2xl pb-24 pt-6 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="mb-6">
              <Button
                variant="ghost"
                onClick={() => router.back()}
                className="mb-4"
              >
                ← Voltar
              </Button>
              <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Solicitar Corrida
              </h1>
              <p className="text-slate-600 mt-2">
                Informe origem e destino para chamar um motorista
              </p>
            </div>

            <Card className="rounded-3xl shadow-lg border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Car className="w-7 h-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">GoCar</h2>
                    <p className="text-white/90 text-sm">Corridas confortáveis</p>
                  </div>
                </div>
              </div>

              <CardContent className="p-6">
                <form onSubmit={handleRequestRide} className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-600" />
                        Origem
                      </Label>
                      <Input
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        placeholder="De onde você está saindo?"
                        required
                        className="mt-2 h-12 rounded-2xl border-2"
                      />
                    </div>

                    <div>
                      <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                        <Navigation className="w-4 h-4 text-purple-600" />
                        Destino
                      </Label>
                      <Input
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="Para onde você vai?"
                        required
                        className="mt-2 h-12 rounded-2xl border-2"
                      />
                    </div>

                    <div>
                      <Label className="text-sm font-bold text-slate-700">
                        Observações (opcional)
                      </Label>
                      <Input
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Ex: Porta verde, apartamento 301"
                        className="mt-2 h-12 rounded-2xl border-2"
                      />
                    </div>
                  </div>

                  {estimatedPrice > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="text-xs text-slate-600 font-medium">Preço Estimado</p>
                            <p className="text-2xl font-black text-emerald-600">
                              R$ {estimatedPrice.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 text-slate-600">
                            <Clock className="w-4 h-4" />
                            <span className="text-xs font-medium">~15 min</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <Button
                    type="submit"
                    disabled={isLoading || !origin || !destination}
                    className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold text-lg shadow-lg"
                  >
                    {isLoading ? "Solicitando..." : "Solicitar Corrida"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <Card className="rounded-2xl border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-xs text-slate-600 font-medium">Motoristas</p>
                  <p className="text-lg font-bold text-slate-800">Verificados</p>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-0 shadow-sm">
                <CardContent className="p-4 text-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-2">
                    <Phone className="w-6 h-6 text-purple-600" />
                  </div>
                  <p className="text-xs text-slate-600 font-medium">Suporte</p>
                  <p className="text-lg font-bold text-slate-800">24/7</p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </main>
      </div>
    </>
  );
}