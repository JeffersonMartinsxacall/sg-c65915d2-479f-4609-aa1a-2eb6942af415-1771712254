import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { MapPin, Navigation, Car, Clock, DollarSign, Map as MapIcon } from "lucide-react";
import { userService } from "@/services/userService";
import { rideService } from "@/services/rideService";
import { useToast } from "@/hooks/use-toast";
import { MapPicker } from "@/components/MapPicker";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export default function RequestRide() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [useMap, setUseMap] = useState(true);

  // Map mode
  const [originAddress, setOriginAddress] = useState("");
  const [originLat, setOriginLat] = useState(0);
  const [originLng, setOriginLng] = useState(0);
  const [destinationAddress, setDestinationAddress] = useState("");
  const [destinationLat, setDestinationLat] = useState(0);
  const [destinationLng, setDestinationLng] = useState(0);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [estimatedPrice, setEstimatedPrice] = useState(0);

  // Manual mode
  const [manualOrigin, setManualOrigin] = useState("");
  const [manualDestination, setManualDestination] = useState("");

  const [notes, setNotes] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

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

  function handleOriginSelect(address: string, lat: number, lng: number) {
    setOriginAddress(address);
    setOriginLat(lat);
    setOriginLng(lng);
  }

  function handleDestinationSelect(address: string, lat: number, lng: number) {
    setDestinationAddress(address);
    setDestinationLat(lat);
    setDestinationLng(lng);
  }

  function handleRouteCalculated(dist: number, dur: number, price: number) {
    setDistance(dist);
    setDuration(dur);
    setEstimatedPrice(price);
  }

  async function handleRequestRide(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    setIsLoading(true);

    const cityId = user.city_id || "00000000-0000-0000-0000-000000000000";

    const rideData = {
      customer_id: user.id,
      city_id: cityId,
      vehicle_type: "car" as const,
      status: "requested" as const,
      pickup_address: useMap ? originAddress : manualOrigin,
      dropoff_address: useMap ? destinationAddress : manualDestination,
      estimated_price: useMap ? estimatedPrice : calculateManualPrice(),
      notes: notes || null,
      payment_method: "cash",
      pickup_latitude: useMap ? originLat : 0,
      pickup_longitude: useMap ? originLng : 0,
      dropoff_latitude: useMap ? destinationLat : 0,
      dropoff_longitude: useMap ? destinationLng : 0,
      estimated_distance: useMap ? distance : null,
      estimated_duration: useMap ? duration : null,
    };

    const ride = await rideService.createRide(rideData);

    if (ride) {
      toast({
        title: "Corrida solicitada! 🚗",
        description: "Procurando motoristas disponíveis...",
      });
      router.push(`/ride/tracking/${ride.id}`);
    } else {
      toast({
        title: "Erro ao solicitar corrida",
        description: "Verifique se você selecionou uma cidade no perfil",
        variant: "destructive",
      });
    }

    setIsLoading(false);
  }

  function calculateManualPrice() {
    const basePrice = 5;
    const pricePerKm = 2.5;
    const estimatedDistance = Math.random() * 10 + 2;
    return Math.round((basePrice + (estimatedDistance * pricePerKm)) * 100) / 100;
  }

  const canSubmit = useMap 
    ? originAddress && destinationAddress && estimatedPrice > 0
    : manualOrigin && manualDestination;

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
                  <Tabs defaultValue="map" onValueChange={(v) => setUseMap(v === "map")}>
                    <TabsList className="grid w-full grid-cols-2 rounded-2xl p-1 bg-slate-100">
                      <TabsTrigger value="map" className="rounded-xl font-bold">
                        <MapIcon className="w-4 h-4 mr-2" />
                        Com Mapa
                      </TabsTrigger>
                      <TabsTrigger value="manual" className="rounded-xl font-bold">
                        <MapPin className="w-4 h-4 mr-2" />
                        Manual
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="map" className="mt-6">
                      <MapPicker
                        onOriginSelect={handleOriginSelect}
                        onDestinationSelect={handleDestinationSelect}
                        onRouteCalculated={handleRouteCalculated}
                      />
                    </TabsContent>

                    <TabsContent value="manual" className="mt-6 space-y-4">
                      <div>
                        <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-blue-600" />
                          Origem
                        </Label>
                        <Input
                          value={manualOrigin}
                          onChange={(e) => setManualOrigin(e.target.value)}
                          placeholder="De onde você está saindo?"
                          required={!useMap}
                          className="mt-2 h-12 rounded-2xl border-2"
                        />
                      </div>

                      <div>
                        <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                          <Navigation className="w-4 h-4 text-purple-600" />
                          Destino
                        </Label>
                        <Input
                          value={manualDestination}
                          onChange={(e) => setManualDestination(e.target.value)}
                          placeholder="Para onde você vai?"
                          required={!useMap}
                          className="mt-2 h-12 rounded-2xl border-2"
                        />
                      </div>
                    </TabsContent>
                  </Tabs>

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

                  {estimatedPrice > 0 && useMap && (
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
                            <span className="text-xs font-medium">~{Math.round(duration)} min</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {distance.toFixed(1)} km
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <Button
                    type="submit"
                    disabled={isLoading || !canSubmit}
                    className="w-full h-14 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold text-lg shadow-lg"
                  >
                    {isLoading ? "Solicitando..." : "Solicitar Corrida"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </>
  );
}