import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { vehicleService } from "@/services/vehicleService";
import { Search, Heart, MapPin, Fuel, Settings, Calendar, Eye } from "lucide-react";

export default function VehiclesPage() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [listingType, setListingType] = useState("sale"); // sale, rent, both
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [yearRange, setYearRange] = useState([2000, 2026]);
  const [fuelType, setFuelType] = useState("");
  const [transmission, setTransmission] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    searchVehicles();
  }, [selectedBrand, selectedType, listingType, fuelType, transmission]);

  const loadData = async () => {
    try {
      const [brandsData] = await Promise.all([
        vehicleService.brands.getAll()
      ]);
      setBrands(brandsData);
      await searchVehicles();
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchVehicles = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      
      if (selectedBrand) filters.brand = selectedBrand;
      if (selectedType) filters.vehicleType = selectedType;
      if (listingType === "sale") filters.isForSale = true;
      if (listingType === "rent") filters.isForRent = true;
      if (fuelType) filters.fuelType = fuelType;
      if (transmission) filters.transmission = transmission;
      if (searchQuery) filters.searchQuery = searchQuery;

      const data = await vehicleService.listings.search(filters);
      setVehicles(data);
    } catch (error) {
      console.error("Error searching vehicles:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleApplyFilters = () => {
    searchVehicles();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <SEO
        title="Veículos - Compra, Venda e Aluguel"
        description="Encontre carros, motos e veículos para comprar ou alugar com segurança e garantia"
      />
      <Header 
        onLoginClick={() => router.push("/login")}
        onCitySelect={() => console.log("City select clicked")}
      />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            🚗 Encontre seu Veículo Ideal
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Milhares de veículos verificados com preço Fipe e garantia
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Buscar por marca, modelo ou versão..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && searchVehicles()}
              className="pl-12 pr-4 py-6 text-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">🔍 Filtros</h2>

                {/* Listing Type */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Tipo de Anúncio</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={listingType === "sale" ? "default" : "outline"}
                      onClick={() => setListingType("sale")}
                      className="w-full"
                    >
                      Comprar
                    </Button>
                    <Button
                      variant={listingType === "rent" ? "default" : "outline"}
                      onClick={() => setListingType("rent")}
                      className="w-full"
                    >
                      Alugar
                    </Button>
                  </div>
                </div>

                {/* Vehicle Type */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Tipo de Veículo</label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos os tipos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todos</SelectItem>
                      <SelectItem value="car">🚗 Carro</SelectItem>
                      <SelectItem value="motorcycle">🏍️ Moto</SelectItem>
                      <SelectItem value="truck">🚚 Caminhão</SelectItem>
                      <SelectItem value="suv">🚙 SUV</SelectItem>
                      <SelectItem value="van">🚐 Van</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Brand */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Marca</label>
                  <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todas as marcas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todas</SelectItem>
                      {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.name}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Fuel Type */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Combustível</label>
                  <Select value={fuelType} onValueChange={setFuelType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todos</SelectItem>
                      <SelectItem value="flex">Flex</SelectItem>
                      <SelectItem value="gasoline">Gasolina</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="electric">Elétrico</SelectItem>
                      <SelectItem value="hybrid">Híbrido</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Transmission */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Câmbio</label>
                  <Select value={transmission} onValueChange={setTransmission}>
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todos</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="automatic">Automático</SelectItem>
                      <SelectItem value="cvt">CVT</SelectItem>
                      <SelectItem value="automated">Automatizado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    Faixa de Preço: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                  </label>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    min={0}
                    max={500000}
                    step={5000}
                    className="mt-2"
                  />
                </div>

                {/* Year Range */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    Ano: {yearRange[0]} - {yearRange[1]}
                  </label>
                  <Slider
                    value={yearRange}
                    onValueChange={setYearRange}
                    min={2000}
                    max={2026}
                    step={1}
                    className="mt-2"
                  />
                </div>

                <Button onClick={handleApplyFilters} className="w-full">
                  Aplicar Filtros
                </Button>

                <Button variant="outline" onClick={() => {
                  setSelectedBrand("");
                  setSelectedType("");
                  setFuelType("");
                  setTransmission("");
                  setPriceRange([0, 500000]);
                  setYearRange([2000, 2026]);
                  setSearchQuery("");
                }} className="w-full mt-2">
                  Limpar Filtros
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Vehicles Grid */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-gray-600">
                {vehicles.length} veículos encontrados
              </p>
              <Link href="/vehicles/sell">
                <Button>+ Anunciar Veículo</Button>
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-t-lg" />
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2" />
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-gray-500 text-lg">
                    Nenhum veículo encontrado com os filtros selecionados.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedBrand("");
                      setSelectedType("");
                      setFuelType("");
                      setTransmission("");
                      searchVehicles();
                    }}
                    className="mt-4"
                  >
                    Limpar Filtros
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {vehicles.map((vehicle) => (
                  <Link key={vehicle.id} href={`/vehicles/${vehicle.id}`}>
                    <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer group">
                      <div className="relative h-48 overflow-hidden rounded-t-lg">
                        {vehicle.images && vehicle.images.length > 0 ? (
                          <img
                            src={vehicle.images[0]}
                            alt={`${vehicle.brand} ${vehicle.model}`}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                            <span className="text-6xl">🚗</span>
                          </div>
                        )}
                        
                        {/* Badges */}
                        <div className="absolute top-2 left-2 flex gap-2">
                          {vehicle.is_certified && (
                            <Badge className="bg-green-500">✓ Certificado</Badge>
                          )}
                          {vehicle.has_warranty && (
                            <Badge className="bg-blue-500">🛡️ Garantia</Badge>
                          )}
                        </div>

                        {/* Favorite Button */}
                        <button className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-lg hover:bg-red-50 transition-colors">
                          <Heart className="h-5 w-5 text-gray-600 hover:text-red-500" />
                        </button>

                        {/* Listing Type Badge */}
                        <div className="absolute bottom-2 left-2">
                          {vehicle.is_for_sale && (
                            <Badge className="bg-purple-500">Venda</Badge>
                          )}
                          {vehicle.is_for_rent && (
                            <Badge className="bg-orange-500 ml-2">Aluguel</Badge>
                          )}
                        </div>
                      </div>

                      <CardContent className="p-4">
                        {/* Brand and Model */}
                        <h3 className="font-bold text-lg mb-1">
                          {vehicle.brand} {vehicle.model}
                        </h3>
                        {vehicle.version && (
                          <p className="text-sm text-gray-600 mb-2">{vehicle.version}</p>
                        )}

                        {/* Price */}
                        <div className="mb-3">
                          {vehicle.is_for_sale && vehicle.sale_price && (
                            <p className="text-2xl font-bold text-blue-600">
                              {formatPrice(vehicle.sale_price)}
                            </p>
                          )}
                          {vehicle.is_for_rent && vehicle.rent_price_daily && (
                            <p className="text-lg font-semibold text-orange-600">
                              {formatPrice(vehicle.rent_price_daily)}/dia
                            </p>
                          )}
                          {vehicle.fipe_price && (
                            <p className="text-xs text-gray-500">
                              Fipe: {formatPrice(vehicle.fipe_price)}
                            </p>
                          )}
                        </div>

                        {/* Specs */}
                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{vehicle.year_model || vehicle.year}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Settings className="h-4 w-4" />
                            <span>{vehicle.mileage?.toLocaleString("pt-BR")} km</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Fuel className="h-4 w-4" />
                            <span className="capitalize">{vehicle.fuel_type}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{vehicle.color}</span>
                          </div>
                        </div>

                        {/* Location and Views */}
                        <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span>São Paulo, SP</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            <span>{vehicle.views_count || 0} views</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Quer Vender seu Veículo?</h2>
          <p className="text-lg mb-6 opacity-90">
            Anuncie grátis e venda mais rápido com nossa plataforma verificada
          </p>
          <Link href="/vehicles/sell">
            <Button size="lg" variant="secondary">
              Anunciar Agora
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}