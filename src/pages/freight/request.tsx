import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { MapPin, Navigation, Package, Truck, ArrowLeft, Plus, X, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { freightService } from "@/services/freightService";
import { authService } from "@/services/authService";
import { MapPicker } from "@/components/MapPicker";
import { motion } from "framer-motion";

type FreightType = "package" | "small_move" | "medium_move" | "large_move" | "special";

interface FreightItem {
  name: string;
  quantity: number;
  weight?: number;
  volume?: number;
  isFragile?: boolean;
  description?: string;
}

export default function FreightRequest() {
  const router = useRouter();
  const { toast } = useToast();
  const { type } = router.query;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [userId, setUserId] = useState<string | null>(null);
  const [freightType, setFreightType] = useState<FreightType>("package");

  // Step 1: Endereços
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupCoords, setPickupCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCoords, setDeliveryCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [showPickupMap, setShowPickupMap] = useState(false);
  const [showDeliveryMap, setShowDeliveryMap] = useState(false);

  // Step 2: Detalhes da carga
  const [items, setItems] = useState<FreightItem[]>([{ name: "", quantity: 1 }]);
  const [totalWeight, setTotalWeight] = useState<number>(0);
  const [totalVolume, setTotalVolume] = useState<number>(0);
  const [pickupFloor, setPickupFloor] = useState<number>(0);
  const [deliveryFloor, setDeliveryFloor] = useState<number>(0);
  const [hasElevatorPickup, setHasElevatorPickup] = useState(false);
  const [hasElevatorDelivery, setHasElevatorDelivery] = useState(false);
  const [needsDisassembly, setNeedsDisassembly] = useState(false);
  const [needsAssembly, setNeedsAssembly] = useState(false);
  const [helpers, setHelpers] = useState<number>(0);
  const [specialInstructions, setSpecialInstructions] = useState("");

  // Step 3: Escolha do veículo e confirmação
  const [vehicleTypes, setVehicleTypes] = useState<any[]>([]);
  const [selectedVehicleType, setSelectedVehicleType] = useState<string>("");
  const [estimatedPrice, setEstimatedPrice] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    checkAuth();
    if (type && typeof type === "string") {
      setFreightType(type as FreightType);
    }
    loadVehicleTypes();
  }, [type]);

  async function checkAuth() {
    const user = await authService.getCurrentUser();
    if (!user) {
      toast({
        title: "Autenticação necessária",
        description: "Faça login para solicitar um frete",
        variant: "destructive",
      });
      router.push("/");
      return;
    }
    setUserId(user.id);
  }

  async function loadVehicleTypes() {
    const types = await freightService.getFreightVehicleTypes();
    setVehicleTypes(types);
  }

  function calculateDistance(coord1: { lat: number; lng: number }, coord2: { lat: number; lng: number }): number {
    const R = 6371;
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

  function addItem() {
    setItems([...items, { name: "", quantity: 1 }]);
  }

  function removeItem(index: number) {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  }

  function updateItem(index: number, field: keyof FreightItem, value: any) {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  }

  async function handleStep1Next() {
    if (!pickupAddress || !pickupCoords) {
      toast({
        title: "Endereço de origem obrigatório",
        description: "Selecione o local de retirada no mapa",
        variant: "destructive",
      });
      return;
    }

    if (!deliveryAddress || !deliveryCoords) {
      toast({
        title: "Endereço de destino obrigatório",
        description: "Selecione o local de entrega no mapa",
        variant: "destructive",
      });
      return;
    }

    const dist = calculateDistance(pickupCoords, deliveryCoords);
    setDistance(dist);
    setStep(2);
  }

  async function handleStep2Next() {
    if (items.some((item) => !item.name)) {
      toast({
        title: "Itens incompletos",
        description: "Preencha o nome de todos os itens",
        variant: "destructive",
      });
      return;
    }

    setStep(3);
  }

  async function handleVehicleSelect(vehicleType: string) {
    setSelectedVehicleType(vehicleType);

    const price = await freightService.calculateFreightPrice({
      vehicleType,
      distanceKm: distance,
      volumeM3: totalVolume,
      weightKg: totalWeight,
      helpers,
      needsDisassembly,
      needsAssembly,
    });

    setEstimatedPrice(price);
  }

  async function handleConfirmFreight() {
    if (!userId || !selectedVehicleType || !pickupCoords || !deliveryCoords) return;

    setIsCreating(true);

    try {
      // Gera um número de requisição simples (no futuro virá do backend)
      const requestNumber = `FR-${Date.now().toString().slice(-6)}`;

      await freightService.createFreightRequest({
        pickupAddress,
        pickupLat: pickupCoords.lat,
        pickupLng: pickupCoords.lng,
        deliveryAddress,
        deliveryLat: deliveryCoords.lat,
        deliveryLng: deliveryCoords.lng,
        vehicleType: selectedVehicleType,
        freightType,
        totalWeight,
        totalVolume,
        pickupFloor,
        deliveryFloor,
        hasElevatorPickup,
        hasElevatorDelivery,
        needsDisassembly,
        needsAssembly,
        helpersCount: helpers, // Mapeando helpers -> helpersCount
        specialInstructions,
        items,
        requestNumber // Campo obrigatório
      });

      toast({
        title: "✅ Frete solicitado!",
        description: "Procurando prestador disponível...",
      });

      router.push("/dashboard");
    } catch (error) {
      console.error("Error creating freight:", error);
      toast({
        title: "Erro ao solicitar frete",
        description: "Tente novamente",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  }

  function getVehicleIcon(type: string) {
    if (type === "motorcycle") return "🛵";
    if (type === "car") return "🚗";
    if (type === "van") return "🚐";
    if (type === "small_truck") return "🚛";
    if (type === "truck_with_crane") return "🏗️";
    return "📦";
  }

  return (
    <>
      <Head>
        <title>Solicitar Frete - Gojek</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Solicitar Frete
                </h1>
                <p className="text-sm text-gray-600">
                  {step === 1 && "Defina origem e destino"}
                  {step === 2 && "Detalhes da carga"}
                  {step === 3 && "Escolha o veículo"}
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
                      ? "bg-gradient-to-r from-orange-600 to-red-600 text-white scale-110"
                      : s < step
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {s}
                </div>
                {s < 3 && (
                  <div className={`w-12 h-1 rounded ${s < step ? "bg-green-500" : "bg-gray-200"}`} />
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
              <Card className="border-2 border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    Local de Retirada
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Digite o endereço de retirada"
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
                        setPickupCoords({ lat, lng });
                        setPickupAddress(address);
                        setShowPickupMap(false);
                      }}
                      onDestinationSelect={() => {}}
                      onRouteCalculated={() => {}}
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
                    Local de Entrega
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Digite o endereço de entrega"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowDeliveryMap(!showDeliveryMap)}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    {deliveryCoords ? "Alterar local no mapa" : "Selecionar no mapa"}
                  </Button>
                  {showDeliveryMap && (
                    <MapPicker
                      onOriginSelect={() => {}}
                      onDestinationSelect={(address, lat, lng) => {
                        setDeliveryCoords({ lat, lng });
                        setDeliveryAddress(address);
                        setShowDeliveryMap(false);
                      }}
                      onRouteCalculated={() => {}}
                    />
                  )}
                  {deliveryCoords && (
                    <Badge variant="secondary" className="text-xs">
                      ✓ Local selecionado
                    </Badge>
                  )}
                </CardContent>
              </Card>

              <Button
                size="lg"
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold py-6"
                onClick={handleStep1Next}
              >
                Continuar
              </Button>
            </motion.div>
          )}

          {/* Step 2: Detalhes da Carga */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              {/* Lista de Itens */}
              <Card>
                <CardHeader>
                  <CardTitle>Lista de Itens</CardTitle>
                  <CardDescription>Adicione todos os itens que serão transportados</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="p-4 border rounded-lg space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Item {index + 1}</Label>
                        {items.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>

                      <div className="grid md:grid-cols-2 gap-3">
                        <div>
                          <Label>Nome do Item *</Label>
                          <Input
                            placeholder="Ex: Sofá, Geladeira..."
                            value={item.name}
                            onChange={(e) => updateItem(index, "name", e.target.value)}
                          />
                        </div>
                        <div>
                          <Label>Quantidade</Label>
                          <Input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value) || 1)}
                          />
                        </div>
                        <div>
                          <Label>Peso Aproximado (kg)</Label>
                          <Input
                            type="number"
                            placeholder="Opcional"
                            value={item.weight || ""}
                            onChange={(e) => updateItem(index, "weight", parseFloat(e.target.value) || undefined)}
                          />
                        </div>
                        <div>
                          <Label>Volume Aproximado (m³)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            placeholder="Opcional"
                            value={item.volume || ""}
                            onChange={(e) => updateItem(index, "volume", parseFloat(e.target.value) || undefined)}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={item.isFragile || false}
                          onCheckedChange={(checked) => updateItem(index, "isFragile", checked)}
                        />
                        <Label>Item Frágil</Label>
                      </div>

                      <div>
                        <Label>Observações</Label>
                        <Textarea
                          placeholder="Descreva características importantes..."
                          value={item.description || ""}
                          onChange={(e) => updateItem(index, "description", e.target.value)}
                        />
                      </div>
                    </div>
                  ))}

                  <Button variant="outline" className="w-full" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar Item
                  </Button>
                </CardContent>
              </Card>

              {/* Detalhes da Mudança */}
              <Card>
                <CardHeader>
                  <CardTitle>Detalhes do Local</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Andar - Retirada</Label>
                      <Input
                        type="number"
                        min={0}
                        placeholder="0 = Térreo"
                        value={pickupFloor}
                        onChange={(e) => setPickupFloor(parseInt(e.target.value) || 0)}
                      />
                      <div className="flex items-center gap-2 mt-2">
                        <Checkbox
                          checked={hasElevatorPickup}
                          onCheckedChange={(checked) => setHasElevatorPickup(!!checked)}
                        />
                        <Label>Tem elevador</Label>
                      </div>
                    </div>

                    <div>
                      <Label>Andar - Entrega</Label>
                      <Input
                        type="number"
                        min={0}
                        placeholder="0 = Térreo"
                        value={deliveryFloor}
                        onChange={(e) => setDeliveryFloor(parseInt(e.target.value) || 0)}
                      />
                      <div className="flex items-center gap-2 mt-2">
                        <Checkbox
                          checked={hasElevatorDelivery}
                          onCheckedChange={(checked) => setHasElevatorDelivery(!!checked)}
                        />
                        <Label>Tem elevador</Label>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={needsDisassembly}
                        onCheckedChange={(checked) => setNeedsDisassembly(!!checked)}
                      />
                      <Label>Precisa desmontagem</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={needsAssembly}
                        onCheckedChange={(checked) => setNeedsAssembly(!!checked)}
                      />
                      <Label>Precisa montagem</Label>
                    </div>
                  </div>

                  <div>
                    <Label>Ajudantes Extras</Label>
                    <Input
                      type="number"
                      min={0}
                      max={5}
                      placeholder="0"
                      value={helpers}
                      onChange={(e) => setHelpers(parseInt(e.target.value) || 0)}
                    />
                    <p className="text-xs text-gray-500 mt-1">Ajudantes além do motorista (R$ 50 cada)</p>
                  </div>

                  <div>
                    <Label>Instruções Especiais</Label>
                    <Textarea
                      placeholder="Ex: Portão trancado, precisa avisar portaria..."
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-4">
                <Button variant="outline" size="lg" className="flex-1" onClick={() => setStep(1)}>
                  Voltar
                </Button>
                <Button
                  size="lg"
                  className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold"
                  onClick={handleStep2Next}
                >
                  Continuar
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Escolha do Veículo */}
          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto space-y-6"
            >
              <Card className="bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
                <CardContent className="pt-6">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Distância</p>
                    <p className="text-2xl font-bold text-orange-600">{distance.toFixed(1)} km</p>
                  </div>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-6">
                {vehicleTypes.map((vehicle) => (
                  <motion.div
                    key={vehicle.type}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card
                      className={`cursor-pointer hover:shadow-xl transition-all border-2 h-full ${
                        selectedVehicleType === vehicle.type ? "border-orange-500 bg-orange-50" : "hover:border-orange-400"
                      }`}
                      onClick={() => handleVehicleSelect(vehicle.type)}
                    >
                      <CardHeader>
                        <div className="text-6xl text-center mb-4">{vehicle.icon}</div>
                        <CardTitle className="text-center text-xl">{vehicle.name}</CardTitle>
                        <CardDescription className="text-center text-sm">
                          {vehicle.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-gray-500">Peso máx.</p>
                            <p className="font-bold">{vehicle.maxWeight} kg</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Volume máx.</p>
                            <p className="font-bold">{vehicle.maxVolume} m³</p>
                          </div>
                        </div>

                        {vehicle.helpersIncluded > 0 && (
                          <Badge variant="secondary" className="w-full justify-center">
                            {vehicle.helpersIncluded} ajudante(s) incluso(s)
                          </Badge>
                        )}

                        {selectedVehicleType === vehicle.type && estimatedPrice > 0 && (
                          <div className="flex items-center justify-center gap-2 text-2xl font-bold text-green-600 pt-3 border-t">
                            <DollarSign className="w-6 h-6" />
                            <span>R$ {estimatedPrice.toFixed(2)}</span>
                          </div>
                        )}

                        <Button
                          className={`w-full ${
                            selectedVehicleType === vehicle.type
                              ? "bg-gradient-to-r from-orange-600 to-red-600"
                              : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {selectedVehicleType === vehicle.type ? "Selecionado" : "Selecionar"}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {selectedVehicleType && estimatedPrice > 0 && (
                <Card className="border-2 border-green-200 bg-green-50">
                  <CardContent className="pt-6">
                    <div className="text-center space-y-2">
                      <p className="text-sm text-gray-600">Valor Total Estimado</p>
                      <p className="text-4xl font-black text-green-600">R$ {estimatedPrice.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">Valor pode variar após avaliação do prestador</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-4">
                <Button variant="outline" size="lg" className="flex-1" onClick={() => setStep(2)}>
                  Voltar
                </Button>
                <Button
                  size="lg"
                  className="flex-1 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold"
                  onClick={handleConfirmFreight}
                  disabled={!selectedVehicleType || isCreating}
                >
                  {isCreating ? "Solicitando..." : "Confirmar Frete"}
                </Button>
              </div>
            </motion.div>
          )}
        </main>
      </div>
    </>
  );
}