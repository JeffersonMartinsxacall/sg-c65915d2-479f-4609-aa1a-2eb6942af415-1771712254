import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { realEstateService } from "@/services/realEstateService";
import { Home, Building2, MapPin, Bed, Bath, Car, PawPrint, Heart, Search, Filter, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Property = Database["public"]["Tables"]["properties"]["Row"];

export default function RealEstatePage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [mode, setMode] = useState<"sale" | "rent" | "daily">("sale");
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  
  // Filtros básicos
  const [searchQuery, setSearchQuery] = useState("");
  const [propertyType, setPropertyType] = useState<string>("all");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  
  // Filtros avançados
  const [bedrooms, setBedrooms] = useState(0);
  const [bathrooms, setBathrooms] = useState(0);
  const [garageSpaces, setGarageSpaces] = useState(0);
  const [acceptsPets, setAcceptsPets] = useState<boolean | undefined>(undefined);
  const [isFurnished, setIsFurnished] = useState<boolean | undefined>(undefined);
  const [minArea, setMinArea] = useState(0);
  const [maxArea, setMaxArea] = useState(0);
  
  // Amenidades
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const amenitiesList = [
    "pool", "gym", "playground", "party_room", "sports_court",
    "sauna", "barbecue", "garden", "elevator", "security_24h"
  ];
  
  const amenitiesLabels: Record<string, string> = {
    pool: "Piscina",
    gym: "Academia",
    playground: "Playground",
    party_room: "Salão de Festas",
    sports_court: "Quadra Esportiva",
    sauna: "Sauna",
    barbecue: "Churrasqueira",
    garden: "Jardim",
    elevator: "Elevador",
    security_24h: "Segurança 24h"
  };

  useEffect(() => {
    loadProperties();
  }, [mode]);

  const loadProperties = async () => {
    setLoading(true);
    try {
      const filters: any = {
        cityId: "1", // TODO: pegar cidade do contexto
        limit: 50
      };

      if (mode === "sale") filters.isSale = true;
      if (mode === "rent") filters.isRent = true;
      if (mode === "daily") filters.isDailyRent = true;

      const results = await realEstateService.searchProperties(filters);
      setProperties(results);
    } catch (error) {
      console.error("Erro ao carregar imóveis:", error);
      toast({
        title: "Erro ao carregar imóveis",
        description: "Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = async () => {
    setLoading(true);
    try {
      const filters: any = {
        cityId: "1",
        limit: 50
      };

      // Modalidade
      if (mode === "sale") {
        filters.isSale = true;
        if (minPrice > 0) filters.minSalePrice = minPrice;
        if (maxPrice > 0) filters.maxSalePrice = maxPrice;
      } else if (mode === "rent") {
        filters.isRent = true;
        if (minPrice > 0) filters.minRentPrice = minPrice;
        if (maxPrice > 0) filters.maxRentPrice = maxPrice;
      } else if (mode === "daily") {
        filters.isDailyRent = true;
        if (minPrice > 0) filters.minDailyPrice = minPrice;
        if (maxPrice > 0) filters.maxDailyPrice = maxPrice;
      }

      // Tipo
      if (propertyType !== "all") {
        filters.propertyType = propertyType;
      }

      // Características
      if (bedrooms > 0) filters.bedrooms = bedrooms;
      if (bathrooms > 0) filters.bathrooms = bathrooms;
      if (garageSpaces > 0) filters.garageSpaces = garageSpaces;

      // 🐕 Pet-friendly
      if (acceptsPets !== undefined) filters.acceptsPets = acceptsPets;

      // Mobiliado
      if (isFurnished !== undefined) filters.isFurnished = isFurnished;

      // Área
      if (minArea > 0) filters.minArea = minArea;
      if (maxArea > 0) filters.maxArea = maxArea;

      // Amenidades
      if (selectedAmenities.length > 0) {
        filters.amenities = selectedAmenities;
      }

      const results = await realEstateService.searchProperties(filters);
      setProperties(results);
      setShowFilters(false);
    } catch (error) {
      console.error("Erro ao aplicar filtros:", error);
      toast({
        title: "Erro ao filtrar",
        description: "Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setPropertyType("all");
    setMinPrice(0);
    setMaxPrice(0);
    setBedrooms(0);
    setBathrooms(0);
    setGarageSpaces(0);
    setAcceptsPets(undefined);
    setIsFurnished(undefined);
    setMinArea(0);
    setMaxArea(0);
    setSelectedAmenities([]);
    loadProperties();
  };

  const formatPrice = (price: number | null, type: "sale" | "rent" | "daily") => {
    if (!price) return "Consulte";
    
    const formatted = new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(price);

    if (type === "rent") return `${formatted}/mês`;
    if (type === "daily") return `${formatted}/diária`;
    return formatted;
  };

  const getPropertyTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      house: "Casa",
      apartment: "Apartamento",
      condo: "Condomínio",
      commercial: "Comercial",
      land: "Terreno",
      farm: "Chácara/Sítio"
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />
      
      <main className="container mx-auto px-4 py-8 mt-20">
        {/* Cabeçalho */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🏠 Encontre seu Imóvel Ideal
          </h1>
          <p className="text-gray-600">
            {mode === "sale" && "Imóveis à venda com os melhores preços"}
            {mode === "rent" && "Imóveis para alugar com transparência total"}
            {mode === "daily" && "Imóveis para temporada estilo Airbnb"}
          </p>
        </div>

        {/* Tabs de Modalidade */}
        <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="mb-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="sale">
              💰 Comprar
            </TabsTrigger>
            <TabsTrigger value="rent">
              🔑 Alugar
            </TabsTrigger>
            <TabsTrigger value="daily">
              🏖️ Diária
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Barra de Busca e Filtros */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Buscar por bairro, cidade, endereço..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <Button
            variant={showFilters ? "default" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            Filtros Avançados
          </Button>
        </div>

        {/* Painel de Filtros Avançados */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Filtros Avançados</h3>
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    <X className="w-4 h-4 mr-2" />
                    Limpar
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Tipo de Imóvel */}
                  <div>
                    <Label>Tipo de Imóvel</Label>
                    <Select value={propertyType} onValueChange={setPropertyType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Todos</SelectItem>
                        <SelectItem value="house">Casa</SelectItem>
                        <SelectItem value="apartment">Apartamento</SelectItem>
                        <SelectItem value="condo">Condomínio</SelectItem>
                        <SelectItem value="commercial">Comercial</SelectItem>
                        <SelectItem value="land">Terreno</SelectItem>
                        <SelectItem value="farm">Chácara/Sítio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Faixa de Preço */}
                  <div className="col-span-2">
                    <Label>Faixa de Preço (R$)</Label>
                    <div className="flex gap-4 items-center">
                      <Input
                        type="number"
                        placeholder="Mínimo"
                        value={minPrice || ""}
                        onChange={(e) => setMinPrice(Number(e.target.value))}
                      />
                      <span>até</span>
                      <Input
                        type="number"
                        placeholder="Máximo"
                        value={maxPrice || ""}
                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  {/* Quartos */}
                  <div>
                    <Label>Quartos (mínimo)</Label>
                    <Select value={bedrooms.toString()} onValueChange={(v) => setBedrooms(Number(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Qualquer</SelectItem>
                        <SelectItem value="1">1+</SelectItem>
                        <SelectItem value="2">2+</SelectItem>
                        <SelectItem value="3">3+</SelectItem>
                        <SelectItem value="4">4+</SelectItem>
                        <SelectItem value="5">5+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Banheiros */}
                  <div>
                    <Label>Banheiros (mínimo)</Label>
                    <Select value={bathrooms.toString()} onValueChange={(v) => setBathrooms(Number(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Qualquer</SelectItem>
                        <SelectItem value="1">1+</SelectItem>
                        <SelectItem value="2">2+</SelectItem>
                        <SelectItem value="3">3+</SelectItem>
                        <SelectItem value="4">4+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Vagas */}
                  <div>
                    <Label>Vagas de Garagem</Label>
                    <Select value={garageSpaces.toString()} onValueChange={(v) => setGarageSpaces(Number(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Qualquer</SelectItem>
                        <SelectItem value="1">1+</SelectItem>
                        <SelectItem value="2">2+</SelectItem>
                        <SelectItem value="3">3+</SelectItem>
                        <SelectItem value="4">4+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* 🐕 DIFERENCIAL: Aceita Pet */}
                  <div className="flex items-center space-x-2 pt-6">
                    <Checkbox
                      id="pets"
                      checked={acceptsPets === true}
                      onCheckedChange={(checked) => setAcceptsPets(checked ? true : undefined)}
                    />
                    <Label htmlFor="pets" className="flex items-center gap-2 cursor-pointer">
                      <PawPrint className="w-4 h-4 text-blue-600" />
                      Aceita Pet 🐕
                    </Label>
                  </div>

                  {/* Mobiliado */}
                  <div className="flex items-center space-x-2 pt-6">
                    <Checkbox
                      id="furnished"
                      checked={isFurnished === true}
                      onCheckedChange={(checked) => setIsFurnished(checked ? true : undefined)}
                    />
                    <Label htmlFor="furnished" className="cursor-pointer">
                      Mobiliado
                    </Label>
                  </div>

                  {/* Área */}
                  <div className="col-span-2">
                    <Label>Área (m²)</Label>
                    <div className="flex gap-4 items-center">
                      <Input
                        type="number"
                        placeholder="Mínimo"
                        value={minArea || ""}
                        onChange={(e) => setMinArea(Number(e.target.value))}
                      />
                      <span>até</span>
                      <Input
                        type="number"
                        placeholder="Máximo"
                        value={maxArea || ""}
                        onChange={(e) => setMaxArea(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  {/* Amenidades */}
                  <div className="col-span-full">
                    <Label className="mb-3 block">Amenidades</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {amenitiesList.map((amenity) => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <Checkbox
                            id={amenity}
                            checked={selectedAmenities.includes(amenity)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedAmenities([...selectedAmenities, amenity]);
                              } else {
                                setSelectedAmenities(selectedAmenities.filter((a) => a !== amenity));
                              }
                            }}
                          />
                          <Label htmlFor={amenity} className="text-sm cursor-pointer">
                            {amenitiesLabels[amenity]}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <Button onClick={applyFilters} className="flex-1">
                    Aplicar Filtros
                  </Button>
                  <Button variant="outline" onClick={() => setShowFilters(false)}>
                    Fechar
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Contador de Resultados */}
        <div className="mb-4 text-gray-600">
          {properties.length} {properties.length === 1 ? "imóvel encontrado" : "imóveis encontrados"}
        </div>

        {/* Grid de Imóveis */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <div className="h-48 bg-gray-200 animate-pulse" />
                <CardContent className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 animate-pulse rounded" />
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-2/3" />
                  <div className="h-6 bg-gray-200 animate-pulse rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <Card className="p-12 text-center">
            <Home className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Nenhum imóvel encontrado
            </h3>
            <p className="text-gray-500 mb-4">
              Tente ajustar os filtros ou buscar em outra região
            </p>
            <Button onClick={clearFilters} variant="outline">
              Limpar Filtros
            </Button>
          </Card>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {properties.map((property) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                className="cursor-pointer"
                onClick={() => router.push(`/real-estate/${property.id}`)}
              >
                <Card className="overflow-hidden hover:shadow-xl transition-shadow">
                  {/* Imagem */}
                  <div className="relative h-48 bg-gradient-to-br from-blue-100 to-purple-100">
                    {property.image_urls && property.image_urls.length > 0 ? (
                      <img
                        src={property.image_urls[0]}
                        alt={property.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Home className="w-16 h-16 text-gray-300" />
                      </div>
                    )}
                    
                    {/* Badge de Tipo */}
                    <Badge className="absolute top-3 left-3 bg-white/90 text-gray-800">
                      {getPropertyTypeLabel(property.property_type)}
                    </Badge>

                    {/* 🐕 Badge Pet-Friendly */}
                    {property.accepts_pets && (
                      <Badge className="absolute top-3 right-3 bg-blue-600 text-white gap-1">
                        <PawPrint className="w-3 h-3" />
                        Pet-Friendly
                      </Badge>
                    )}

                    {/* Botão Favoritar */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute bottom-3 right-3 bg-white/90 hover:bg-white"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast({ title: "Adicionado aos favoritos!" });
                      }}
                    >
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>

                  <CardContent className="p-4">
                    {/* Título */}
                    <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-1">
                      {property.title}
                    </h3>

                    {/* Localização */}
                    <div className="flex items-center gap-1 text-gray-600 text-sm mb-3">
                      <MapPin className="w-4 h-4" />
                      <span className="line-clamp-1">{property.address}</span>
                    </div>

                    {/* Características */}
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      {property.bedrooms > 0 && (
                        <div className="flex items-center gap-1">
                          <Bed className="w-4 h-4" />
                          {property.bedrooms}
                        </div>
                      )}
                      {property.bathrooms > 0 && (
                        <div className="flex items-center gap-1">
                          <Bath className="w-4 h-4" />
                          {property.bathrooms}
                        </div>
                      )}
                      {property.garage_spaces > 0 && (
                        <div className="flex items-center gap-1">
                          <Car className="w-4 h-4" />
                          {property.garage_spaces}
                        </div>
                      )}
                      {property.area_sqm && (
                        <div className="text-gray-500">
                          {property.area_sqm}m²
                        </div>
                      )}
                    </div>

                    {/* Preço */}
                    <div className="border-t pt-3">
                      <div className="text-2xl font-bold text-blue-600">
                        {mode === "sale" && formatPrice(property.sale_price, "sale")}
                        {mode === "rent" && formatPrice(property.rent_price_monthly, "rent")}
                        {mode === "daily" && formatPrice(property.rent_price_daily, "daily")}
                      </div>
                      
                      {mode === "rent" && property.condominium_fee && (
                        <div className="text-sm text-gray-500 mt-1">
                          + Condomínio: {formatPrice(property.condominium_fee, "rent")}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}