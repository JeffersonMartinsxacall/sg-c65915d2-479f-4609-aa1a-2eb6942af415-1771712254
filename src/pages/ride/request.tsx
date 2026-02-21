import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { MapPin, Navigation, Clock, DollarSign, ArrowLeft, Bike, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { rideService } from "@/services/rideService";
import { paymentService } from "@/services/paymentService";
import { authService } from "@/services/authService";
import { MapPicker } from "@/components/MapPicker";
import { motion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";
import { cityService } from "@/services/cityService";

type VehicleCategory = Database["public"]["Tables"]["ride_vehicle_categories"]["Row"];

export default function RequestRide() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [userId, setUserId] = useState<string | null>(null);
  
  // Step 1: Endereços
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupCoords, setPickupCoords] = useState<{lat: number, lng: number} | null>(null);
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [dropoffCoords, setDropoffCoords] = useState<{lat: number, lng: number} | null>(null);
  const [showPickupMap, setShowPickupMap] = useState(false);
  const [showDropoffMap, setShowDropoffMap] = useState(false);
  
  // Step 2: Categorias de veículos
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory | null>(null);
  const [distance, setDistance] = useState<number>(0);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [cityId, setCityId] = useState<string | null>(null);
  
  // Step 3: Confirmação
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    checkAuth();
    loadCategories();
    loadDefaultCity();
  }, []);

  async function loadDefaultCity() {
    // Tenta pegar cidade padrão ou a primeira ativa
    const city = await cityService.getDefaultCity();
    if (city) {
      setCityId(city.id);
    }
  }

  async function checkAuth() {
    const user = await authService.getCurrentUser();
    if (!user) {
      toast({
        title: "Autenticação necessária",
        description: "Faça login para solicitar uma corrida",
        variant: "destructive",
      });
      router.push("/");
      return;
    }
    setUserId(user.id);
  }

  async function loadCategories() {
    const cats = await rideService.getVehicleCategories();
    setCategories(cats);
  }

  async function calculatePrices() {
    if (!pickupCoords || !dropoffCoords || categories.length === 0) return;

    setLoadingPrices(true);
    
    // Calcular distância aproximada (em km)
    const dist = calculateDistance(pickupCoords, dropoffCoords);
    setDistance(dist);

    // Calcular preço para cada categoria
    const newPrices: Record<string, number> = {};
    for (const cat of categories) {
      const price = await rideService.calculatePrice(cat.id, dist);
      newPrices[cat.id] = price;
    }
    setPrices(newPrices);
    setLoadingPrices(false);
  }

  function calculateDistance(coord1: {lat: number, lng: number}, coord2: {lat: number, lng: number}): number {
    const R = 6371; // Raio da Terra em km
    const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
    const dLon = ((coord2.lng - coord1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((coord1.lat * Math.PI) / 180) *
        Math.cos((coord2.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function getEstimatedTime(category: VehicleCategory, distanceKm: number): number {
    // Usar speed_factor do banco de dados (padrão 1.0 = 30km/h)
    const baseSpeed = 30;
    const speed = baseSpeed * (category.speed_factor || 1);
    return Math.ceil((distanceKm / speed) * 60); // Retorna minutos
  }

  function handleStep1Next() {
    if (!pickupAddress || !pickupCoords) {
      toast({
        title: "Endereço de origem obrigatório",
        description: "Selecione o local de partida no mapa",
        variant: "destructive",
      });
      return;
    }

    if (!dropoffAddress || !dropoffCoords) {
      toast({
        title: "Endereço de destino obrigatório",
        description: "Selecione o local de destino no mapa",
        variant: "destructive",
      });
      return;
    }

    calculatePrices();
    setStep(2);
  }

  function handleStep2Next(category: VehicleCategory) {
    setSelectedCategory(category);
    setStep(3);
  }

  async function handleConfirmRide() {
    if (!userId || !selectedCategory || !pickupCoords || !dropoffCoords) return;
    
    // Fallback se não tiver cidade carregada
    let currentCityId = cityId;
    if (!currentCityId) {
      const city = await cityService.getDefaultCity();
      if (city) currentCityId = city.id;
      else {
        toast({
          title: "Erro de configuração",
          description: "Nenhuma cidade disponível para serviço",
          variant: "destructive",
        });
        return;
      }
    }

    setIsCreating(true);

    try {
      const estimatedPrice = prices[selectedCategory.id] || 0;

      const ride = await rideService.createRide({
        customer_id: userId,
        city_id: currentCityId, // Adicionado city_id obrigatório
        pickup_address: pickupAddress,
        pickup_latitude: pickupCoords.lat,
        pickup_longitude: pickupCoords.lng,
        dropoff_address: dropoffAddress,
        dropoff_latitude: dropoffCoords.lat,
        dropoff_longitude: dropoffCoords.lng,
        vehicle_type: selectedCategory.vehicle_type,
        status: "requested",
        estimated_price: estimatedPrice,
        estimated_distance: distance,
        ride_category_id: selectedCategory.id
      });

      if (!ride) {
        throw new Error("Falha ao criar corrida");
      }

      // Criar transação de pagamento pendente
      // Removido campo 'type' que não existe no banco
      await paymentService.createTransaction({
        user_id: userId,
        amount: estimatedPrice,
        status: "pending",
        description: `Corrida ${selectedCategory.display_name} - ${distance.toFixed(1)}km`,
        ride_id: ride.id,
        payment_method: "cash" // Padrão inicial
      });

      toast({
        title: "✅ Corrida solicitada!",
        description: "Procurando motorista disponível...",
      });

      router.push(`/ride/tracking/${ride.id}`);
    } catch (error) {
      console.error("Error creating ride:", error);
      toast({
        title: "Erro ao solicitar corrida",
        description: "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  }

  function getCategoryIcon(vehicleType: string) {
    if (vehicleType === "motorcycle") return <Bike className="w-12 h-12" />;
    if (vehicleType === "car") return <Car className="w-12 h-12" />;
    return <Car className="w-12 h-12" />;
  }

  function getCategoryColor(categoryName: string) {
    if (categoryName.includes("Moto")) return "from-orange-500 to-red-500";
    if (categoryName.includes("Economy")) return "from-blue-500 to-cyan-500";
    if (categoryName.includes("Premium")) return "from-purple-500 to-pink-500";
    return "from-gray-500 to-gray-700";
  }

  return (
    <>
      <Head>
        <title>Solicitar Corrida - Gojek</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  Solicitar Corrida
                </h1>
                <p className="text-sm text-gray-600">
                  {step === 1 && "Defina origem e destino"}
                  {step === 2 && "Escolha seu veículo"}
                  {step === 3 && "Confirme sua corrida"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          {/* Progress Bar */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                    s === step
                      ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white scale-110"
                      : s < step
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div
                    className={`w-12 h-1 rounded ${
                      s < step ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Endereços */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              {/* Origem */}
              <Card className="border-2 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    Origem
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Digite o endereço de origem"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowPickupMap(!showPickupMap)}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    {pickupCoords ? "Alterar local no mapa" : "Selecionar no mapa"}
                  </Button>
                  {showPickupMap && (
                    <MapPicker
                      onOriginSelect={(address, lat, lng) => {
                        setPickupCoords({lat, lng});
                        setPickupAddress(address);
                        setShowPickupMap(false);
                      }}
                      onDestinationSelect={() => {}} // Não usado aqui
                      onRouteCalculated={() => {}}   // Não usado aqui
                    />
                  )}
                  {pickupCoords && (
                    <Badge variant="secondary" className="text-xs">
                      ✓ Local selecionado
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {/* Destino */}
              <Card className="border-2 border-red-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    Destino
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Digite o endereço de destino"
                    value={dropoffAddress}
                    onChange={(e) => setDropoffAddress(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowDropoffMap(!showDropoffMap)}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    {dropoffCoords ? "Alterar local no mapa" : "Selecionar no mapa"}
                  </Button>
                  {showDropoffMap && (
                    <MapPicker
                      onOriginSelect={() => {}}      // Não usado aqui
                      onDestinationSelect={(address, lat, lng) => {
                        setDropoffCoords({lat, lng});
                        setDropoffAddress(address);
                        setShowDropoffMap(false);
                      }}
                      onRouteCalculated={() => {}}   // Não usado aqui
                    />
                  )}
                  {dropoffCoords && (
                    <Badge variant="secondary" className="text-xs">
                      ✓ Local selecionado
                    </Badge>
                  )}
                </CardContent>
              </Card>

              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold py-6"
                onClick={handleStep1Next}
              >
                Continuar
              </Button>
            </motion.div>
          )}

          {/* Step 2: Escolher Categoria */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-600" />
                      <span className="font-medium truncate max-w-[200px]">{pickupAddress}</span>
                    </div>
                    <div className="text-gray-500">→</div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-600" />
                      <span className="font-medium truncate max-w-[200px]">{dropoffAddress}</span>
                    </div>
                  </div>
                  <p className="text-center mt-2 text-lg font-bold text-blue-600">
                    {distance.toFixed(1)} km
                  </p>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                {loadingPrices ? (
                  <div className="col-span-2 text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
                    <p className="mt-4 text-gray-600">Calculando preços...</p>
                  </div>
                ) : (
                  categories.map((cat) => (
                    <motion.div
                      key={cat.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card
                        className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-blue-400 h-full"
                        onClick={() => handleStep2Next(cat)}
                      >
                        <CardHeader>
                          <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${getCategoryColor(cat.display_name)} flex items-center justify-center text-white mb-4`}>
                            {getCategoryIcon(cat.vehicle_type)}
                          </div>
                          <CardTitle className="text-center text-xl">
                            {cat.display_name}
                          </CardTitle>
                          <CardDescription className="text-center">
                            {cat.description}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between py-2 border-t">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span>{getEstimatedTime(cat, distance)} min</span>
                            </div>
                            <div className="flex items-center gap-2 text-lg font-bold text-green-600">
                              <DollarSign className="w-5 h-5" />
                              <span>R$ {(prices[cat.id] || 0).toFixed(2)}</span>
                            </div>
                          </div>
                          <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
                            Selecionar
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>

              <Button variant="outline" size="lg" className="w-full" onClick={() => setStep(1)}>
                Voltar
              </Button>
            </motion.div>
          )}

          {/* Step 3: Confirmação */}
          {step === 3 && selectedCategory && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <Card className="border-2 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-center text-2xl">Confirmar Corrida</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Veículo Selecionado */}
                  <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getCategoryColor(selectedCategory.display_name)} flex items-center justify-center text-white`}>
                      {getCategoryIcon(selectedCategory.vehicle_type)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{selectedCategory.display_name}</h3>
                      <p className="text-sm text-gray-600">{selectedCategory.description}</p>
                    </div>
                  </div>

                  {/* Rota */}
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Origem</p>
                        <p className="font-medium">{pickupAddress}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Destino</p>
                        <p className="font-medium">{dropoffAddress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Resumo */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Distância</span>
                      <span className="font-bold">{distance.toFixed(1)} km</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Tempo Estimado</span>
                      <span className="font-bold">
                        {getEstimatedTime(selectedCategory, distance)} min
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-green-200">
                      <span className="text-lg font-bold">Valor Total</span>
                      <span className="text-2xl font-black text-green-600">
                        R$ {(prices[selectedCategory.id] || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Botões */}
                  <div className="space-y-3">
                    <Button
                      size="lg"
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold py-6"
                      onClick={handleConfirmRide}
                      disabled={isCreating}
                    >
                      {isCreating ? "Solicitando..." : "Confirmar e Solicitar"}
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full"
                      onClick={() => setStep(2)}
                      disabled={isCreating}
                    >
                      Voltar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </main>
      </div>
    </>
  );
}