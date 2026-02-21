import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { MapPin, Navigation, Clock, DollarSign, ArrowLeft, Bike, Car, PawPrint, Baby, Accessibility, UserCheck, Eye, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { rideService } from "@/services/rideService";
import { paymentService } from "@/services/paymentService";
import { authService } from "@/services/authService";
import { MapPicker } from "@/components/MapPicker";
import { motion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";
import { cityService } from "@/services/cityService";

type VehicleCategory = Database["public"]["Tables"]["ride_vehicle_categories"]["Row"];
type SpecialRequirementType = "pet" | "elderly" | "child" | "wheelchair" | "vip" | "pregnant";

interface SpecialRequirement {
  type: SpecialRequirementType;
  petType?: string;
  petWeight?: number;
  petTemperament?: string;
  childAge?: number;
  childWeight?: number;
  childHeight?: number;
  needsCarSeat?: boolean;
  mobilityAidType?: string;
  needsAssistance?: boolean;
  vipLevel?: string;
  requiresPrivacy?: boolean;
  pregnancyWeeks?: number;
  notes?: string;
}

export default function RequestRide() {
  const router = useRouter();
  const { toast } = useToast();
  const { special } = router.query;
  
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [userId, setUserId] = useState<string | null>(null);
  
  // Step 1: Tipo de passageiro
  const [hasSpecialNeeds, setHasSpecialNeeds] = useState(false);
  const [specialType, setSpecialType] = useState<SpecialRequirementType | null>(null);
  const [specialRequirement, setSpecialRequirement] = useState<SpecialRequirement | null>(null);
  
  // Step 2: Endereços
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupCoords, setPickupCoords] = useState<{lat: number, lng: number} | null>(null);
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [dropoffCoords, setDropoffCoords] = useState<{lat: number, lng: number} | null>(null);
  const [showPickupMap, setShowPickupMap] = useState(false);
  const [showDropoffMap, setShowDropoffMap] = useState(false);
  
  // Step 3: Categorias de veículos
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory | null>(null);
  const [distance, setDistance] = useState<number>(0);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [cityId, setCityId] = useState<string | null>(null);
  
  // Step 4: Confirmação
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    checkAuth();
    loadCategories();
    loadDefaultCity();
    
    // Verificar se veio de link direto com necessidade especial
    if (special && typeof special === "string") {
      setHasSpecialNeeds(true);
      setSpecialType(special as SpecialRequirementType);
    }
  }, [special]);

  async function loadDefaultCity() {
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
    // Filtrar apenas categorias de transporte de passageiros (car e motorcycle)
    const passengerCats = cats.filter(c => c.vehicle_type === "car" || c.vehicle_type === "motorcycle");
    setCategories(passengerCats);
  }

  async function calculatePrices() {
    if (!pickupCoords || !dropoffCoords || categories.length === 0) return;

    setLoadingPrices(true);
    
    const dist = calculateDistance(pickupCoords, dropoffCoords);
    setDistance(dist);

    const newPrices: Record<string, number> = {};
    for (const cat of categories) {
      const price = await rideService.calculatePrice(cat.id, dist);
      newPrices[cat.id] = price;
    }
    setPrices(newPrices);
    setLoadingPrices(false);
  }

  function calculateDistance(coord1: {lat: number, lng: number}, coord2: {lat: number, lng: number}): number {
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

  function getEstimatedTime(category: VehicleCategory, distanceKm: number): number {
    const baseSpeed = 30;
    const speed = baseSpeed * (category.speed_factor || 1);
    return Math.ceil((distanceKm / speed) * 60);
  }

  function handleStep1Next() {
    if (hasSpecialNeeds && !specialType) {
      toast({
        title: "Selecione o tipo de necessidade",
        description: "Escolha o tipo de assistência necessária",
        variant: "destructive",
      });
      return;
    }
    
    if (hasSpecialNeeds && specialType) {
      // Validar campos específicos conforme o tipo
      const requirement: SpecialRequirement = { type: specialType };
      
      if (specialType === "pet") {
        const petTypeInput = document.getElementById("pet-type") as HTMLSelectElement;
        const petWeightInput = document.getElementById("pet-weight") as HTMLInputElement;
        
        if (!petTypeInput?.value) {
          toast({ title: "Tipo de pet obrigatório", variant: "destructive" });
          return;
        }
        
        requirement.petType = petTypeInput.value;
        requirement.petWeight = parseFloat(petWeightInput?.value || "0");
        requirement.petTemperament = (document.getElementById("pet-temperament") as HTMLSelectElement)?.value;
        requirement.notes = (document.getElementById("pet-notes") as HTMLTextAreaElement)?.value;
      }
      
      if (specialType === "child") {
        const childAgeInput = document.getElementById("child-age") as HTMLInputElement;
        const childWeightInput = document.getElementById("child-weight") as HTMLInputElement;
        
        if (!childAgeInput?.value || !childWeightInput?.value) {
          toast({ title: "Idade e peso da criança obrigatórios", variant: "destructive" });
          return;
        }
        
        requirement.childAge = parseFloat(childAgeInput.value);
        requirement.childWeight = parseFloat(childWeightInput.value);
        requirement.childHeight = parseFloat((document.getElementById("child-height") as HTMLInputElement)?.value || "0");
        requirement.needsCarSeat = (document.getElementById("needs-car-seat") as HTMLInputElement)?.checked;
        requirement.notes = (document.getElementById("child-notes") as HTMLTextAreaElement)?.value;
      }
      
      if (specialType === "wheelchair") {
        const mobilityAidInput = document.getElementById("mobility-aid") as HTMLSelectElement;
        
        if (!mobilityAidInput?.value) {
          toast({ title: "Tipo de equipamento obrigatório", variant: "destructive" });
          return;
        }
        
        requirement.mobilityAidType = mobilityAidInput.value;
        requirement.needsAssistance = (document.getElementById("needs-assistance") as HTMLInputElement)?.checked;
        requirement.notes = (document.getElementById("wheelchair-notes") as HTMLTextAreaElement)?.value;
      }
      
      if (specialType === "elderly") {
        requirement.needsAssistance = (document.getElementById("elderly-assistance") as HTMLInputElement)?.checked;
        requirement.notes = (document.getElementById("elderly-notes") as HTMLTextAreaElement)?.value;
      }
      
      if (specialType === "vip") {
        requirement.vipLevel = (document.getElementById("vip-level") as HTMLSelectElement)?.value;
        requirement.requiresPrivacy = (document.getElementById("requires-privacy") as HTMLInputElement)?.checked;
        requirement.notes = (document.getElementById("vip-notes") as HTMLTextAreaElement)?.value;
      }
      
      if (specialType === "pregnant") {
        const weeksInput = document.getElementById("pregnancy-weeks") as HTMLInputElement;
        requirement.pregnancyWeeks = parseFloat(weeksInput?.value || "0");
        requirement.notes = (document.getElementById("pregnant-notes") as HTMLTextAreaElement)?.value;
      }
      
      setSpecialRequirement(requirement);
    }
    
    setStep(2);
  }

  function handleStep2Next() {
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
    setStep(3);
  }

  function handleStep3Next(category: VehicleCategory) {
    setSelectedCategory(category);
    setStep(4);
  }

  async function handleConfirmRide() {
    if (!userId || !selectedCategory || !pickupCoords || !dropoffCoords) return;
    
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
      const estimatedDuration = getEstimatedTime(selectedCategory, distance);

      const ride = await rideService.createRide({
        pickupAddress: pickupAddress,
        pickupLat: pickupCoords.lat,
        pickupLng: pickupCoords.lng,
        dropoffAddress: dropoffAddress,
        dropoffLat: dropoffCoords.lat,
        dropoffLng: dropoffCoords.lng,
        categoryId: selectedCategory.id,
        vehicleType: selectedCategory.vehicle_type,
        estimatedDistance: distance,
        estimatedPrice: estimatedPrice,
        specialRequirements: specialRequirement || undefined
      });

      // Create transaction record
      await paymentService.transactions.create({
        userId: userId,
        amount: estimatedPrice,
        type: "payment",
        status: "pending",
        paymentMethod: "cash", // Default to cash for initial request
        description: `Corrida de ${pickupAddress} para ${dropoffAddress}`,
        relatedType: "ride",
        relatedId: "temp-id", // This would be the actual ride ID
        metadata: {
          pickup: pickupAddress,
          dropoff: dropoffAddress,
          distance,
          duration: estimatedDuration
        }
      });

      toast({
        title: "✅ Corrida solicitada!",
        description: "Procurando motorista disponível...",
      });

      router.push(`/ride/tracking/${ride?.id}`);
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

  function getSpecialIcon(type: SpecialRequirementType) {
    if (type === "pet") return <PawPrint className="w-8 h-8" />;
    if (type === "child") return <Baby className="w-8 h-8" />;
    if (type === "wheelchair") return <Accessibility className="w-8 h-8" />;
    if (type === "elderly") return <UserCheck className="w-8 h-8" />;
    if (type === "vip") return <Eye className="w-8 h-8" />;
    if (type === "pregnant") return <Heart className="w-8 h-8" />;
    return null;
  }

  function getSpecialLabel(type: SpecialRequirementType) {
    if (type === "pet") return "Transporte de Pet";
    if (type === "child") return "Transporte de Criança";
    if (type === "wheelchair") return "Acessível PCD";
    if (type === "elderly") return "Assistência a Idoso";
    if (type === "vip") return "Serviço VIP";
    if (type === "pregnant") return "Gestante";
    return "";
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
                  {step === 1 && "Tipo de passageiro"}
                  {step === 2 && "Defina origem e destino"}
                  {step === 3 && "Escolha seu veículo"}
                  {step === 4 && "Confirme sua corrida"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          {/* Progress Bar */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3, 4].map((s) => (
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
                {s < 4 && (
                  <div
                    className={`w-12 h-1 rounded ${
                      s < step ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Tipo de Passageiro */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto space-y-6"
            >
              <Card className="border-2 border-blue-200">
                <CardHeader>
                  <CardTitle>Você precisa de alguma assistência especial?</CardTitle>
                  <CardDescription>
                    Selecione se precisar de um serviço especializado
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Button
                      variant={!hasSpecialNeeds ? "default" : "outline"}
                      size="lg"
                      className="flex-1"
                      onClick={() => {
                        setHasSpecialNeeds(false);
                        setSpecialType(null);
                        setSpecialRequirement(null);
                      }}
                    >
                      Corrida Normal
                    </Button>
                    <Button
                      variant={hasSpecialNeeds ? "default" : "outline"}
                      size="lg"
                      className="flex-1"
                      onClick={() => setHasSpecialNeeds(true)}
                    >
                      Preciso de Assistência
                    </Button>
                  </div>

                  {hasSpecialNeeds && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-4"
                    >
                      <div className="grid md:grid-cols-3 gap-4">
                        {[
                          { type: "pet" as SpecialRequirementType, label: "Pet", icon: "🐾", color: "orange" },
                          { type: "child" as SpecialRequirementType, label: "Criança", icon: "👶", color: "blue" },
                          { type: "elderly" as SpecialRequirementType, label: "Idoso", icon: "👴", color: "purple" },
                          { type: "wheelchair" as SpecialRequirementType, label: "PCD", icon: "♿", color: "green" },
                          { type: "vip" as SpecialRequirementType, label: "VIP", icon: "🎭", color: "yellow" },
                          { type: "pregnant" as SpecialRequirementType, label: "Gestante", icon: "🤰", color: "pink" }
                        ].map((option) => (
                          <Card
                            key={option.type}
                            className={`cursor-pointer hover:shadow-lg transition-all border-2 ${
                              specialType === option.type ? `border-${option.color}-500 bg-${option.color}-50` : "hover:border-blue-300"
                            }`}
                            onClick={() => setSpecialType(option.type)}
                          >
                            <CardContent className="pt-6 text-center">
                              <div className="text-4xl mb-2">{option.icon}</div>
                              <p className="font-semibold">{option.label}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>

                      {/* Formulários Específicos */}
                      {specialType === "pet" && (
                        <Card className="bg-orange-50 border-orange-200">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <PawPrint className="w-6 h-6" />
                              Informações do Pet
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <Label htmlFor="pet-type">Tipo de Pet *</Label>
                              <Select>
                                <SelectTrigger id="pet-type">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="dog">Cachorro</SelectItem>
                                  <SelectItem value="cat">Gato</SelectItem>
                                  <SelectItem value="bird">Pássaro</SelectItem>
                                  <SelectItem value="other">Outro</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="pet-weight">Peso Aproximado (kg)</Label>
                                <Input id="pet-weight" type="number" placeholder="5" />
                              </div>
                              <div>
                                <Label htmlFor="pet-temperament">Temperamento</Label>
                                <Select>
                                  <SelectTrigger id="pet-temperament">
                                    <SelectValue placeholder="Selecione" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="calm">Calmo</SelectItem>
                                    <SelectItem value="moderate">Moderado</SelectItem>
                                    <SelectItem value="anxious">Ansioso</SelectItem>
                                    <SelectItem value="aggressive">Agressivo</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            
                            <div>
                              <Label htmlFor="pet-notes">Observações</Label>
                              <Textarea id="pet-notes" placeholder="Ex: Precisa de caixa de transporte, tem medo de barulho..." />
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {specialType === "child" && (
                        <Card className="bg-blue-50 border-blue-200">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Baby className="w-6 h-6" />
                              Informações da Criança
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid md:grid-cols-3 gap-4">
                              <div>
                                <Label htmlFor="child-age">Idade (anos) *</Label>
                                <Input id="child-age" type="number" placeholder="5" />
                              </div>
                              <div>
                                <Label htmlFor="child-weight">Peso (kg) *</Label>
                                <Input id="child-weight" type="number" placeholder="20" />
                              </div>
                              <div>
                                <Label htmlFor="child-height">Altura (cm)</Label>
                                <Input id="child-height" type="number" placeholder="110" />
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Checkbox id="needs-car-seat" />
                              <Label htmlFor="needs-car-seat">Precisa de cadeirinha (fornecida pelo motorista)</Label>
                            </div>
                            
                            <div>
                              <Label htmlFor="child-notes">Observações</Label>
                              <Textarea id="child-notes" placeholder="Ex: Alergia, comportamento..." />
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {specialType === "wheelchair" && (
                        <Card className="bg-green-50 border-green-200">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Accessibility className="w-6 h-6" />
                              Acessibilidade
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <Label htmlFor="mobility-aid">Equipamento de Mobilidade *</Label>
                              <Select>
                                <SelectTrigger id="mobility-aid">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="manual_wheelchair">Cadeira de Rodas Manual</SelectItem>
                                  <SelectItem value="electric_wheelchair">Cadeira de Rodas Elétrica</SelectItem>
                                  <SelectItem value="walker">Andador</SelectItem>
                                  <SelectItem value="crutches">Muletas</SelectItem>
                                  <SelectItem value="scooter">Scooter</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Checkbox id="needs-assistance" />
                              <Label htmlFor="needs-assistance">Preciso de assistência para embarque/desembarque</Label>
                            </div>
                            
                            <div>
                              <Label htmlFor="wheelchair-notes">Observações</Label>
                              <Textarea id="wheelchair-notes" placeholder="Ex: Dimensões do equipamento, instruções especiais..." />
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {specialType === "elderly" && (
                        <Card className="bg-purple-50 border-purple-200">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <UserCheck className="w-6 h-6" />
                              Assistência a Idoso
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center gap-2">
                              <Checkbox id="elderly-assistance" />
                              <Label htmlFor="elderly-assistance">Preciso de assistência para embarque/desembarque</Label>
                            </div>
                            
                            <div>
                              <Label htmlFor="elderly-notes">Observações</Label>
                              <Textarea id="elderly-notes" placeholder="Ex: Dificuldade de locomoção, necessita tempo extra..." />
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {specialType === "vip" && (
                        <Card className="bg-yellow-50 border-yellow-200">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Eye className="w-6 h-6" />
                              Serviço VIP
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <Label htmlFor="vip-level">Nível de Discrição</Label>
                              <Select>
                                <SelectTrigger id="vip-level">
                                  <SelectValue placeholder="Selecione" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="standard">Padrão</SelectItem>
                                  <SelectItem value="high">Alta</SelectItem>
                                  <SelectItem value="maximum">Máxima</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Checkbox id="requires-privacy" />
                              <Label htmlFor="requires-privacy">Privacidade total necessária</Label>
                            </div>
                            
                            <div>
                              <Label htmlFor="vip-notes">Observações</Label>
                              <Textarea id="vip-notes" placeholder="Ex: Rotas alternativas, entrada discreta..." />
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {specialType === "pregnant" && (
                        <Card className="bg-pink-50 border-pink-200">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Heart className="w-6 h-6" />
                              Gestante
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <Label htmlFor="pregnancy-weeks">Semanas de Gestação</Label>
                              <Input id="pregnancy-weeks" type="number" placeholder="20" />
                            </div>
                            
                            <div>
                              <Label htmlFor="pregnant-notes">Observações</Label>
                              <Textarea id="pregnant-notes" placeholder="Ex: Gestação de risco, necessita paradas..." />
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </motion.div>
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

          {/* Step 2: Endereços */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              {/* Badge de Necessidade Especial */}
              {specialRequirement && (
                <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      {getSpecialIcon(specialRequirement.type)}
                      <div>
                        <p className="font-bold text-lg">{getSpecialLabel(specialRequirement.type)}</p>
                        <p className="text-sm text-gray-600">Motorista especializado será selecionado</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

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
                      onOriginSelect={() => {}}
                      onDestinationSelect={(address, lat, lng) => {
                        setDropoffCoords({lat, lng});
                        setDropoffAddress(address);
                        setShowDropoffMap(false);
                      }}
                      onRouteCalculated={() => {}}
                    />
                  )}
                  {dropoffCoords && (
                    <Badge variant="secondary" className="text-xs">
                      ✓ Local selecionado
                    </Badge>
                  )}
                </CardContent>
              </Card>

              <div className="flex gap-4">
                <Button variant="outline" size="lg" className="flex-1" onClick={() => setStep(1)}>
                  Voltar
                </Button>
                <Button
                  size="lg"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold"
                  onClick={handleStep2Next}
                >
                  Continuar
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Escolher Categoria */}
          {step === 3 && (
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
                        onClick={() => handleStep3Next(cat)}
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

              <Button variant="outline" size="lg" className="w-full" onClick={() => setStep(2)}>
                Voltar
              </Button>
            </motion.div>
          )}

          {/* Step 4: Confirmação */}
          {step === 4 && selectedCategory && (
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

                  {/* Badge de Necessidade Especial */}
                  {specialRequirement && (
                    <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200">
                      {getSpecialIcon(specialRequirement.type)}
                      <div className="flex-1">
                        <p className="font-bold">{getSpecialLabel(specialRequirement.type)}</p>
                        <p className="text-sm text-gray-600">Motorista especializado</p>
                      </div>
                      <Badge variant="secondary">Especial</Badge>
                    </div>
                  )}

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
                      onClick={() => setStep(3)}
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