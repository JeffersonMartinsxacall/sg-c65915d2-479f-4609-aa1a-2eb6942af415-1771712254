import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { vehicleService } from "@/services/vehicleService";
import { 
  Calendar, MapPin, Fuel, Settings, ShieldCheck, 
  History, DollarSign, Heart, Share2, MessageCircle,
  CheckCircle2, AlertCircle, Car, Info
} from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

export default function VehicleDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const { toast } = useToast();
  
  const [vehicle, setVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [fipeData, setFipeData] = useState<any>(null);
  const [testDriveDate, setTestDriveDate] = useState("");
  const [offerAmount, setOfferAmount] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (id) {
      loadVehicle();
    }
  }, [id]);

  const loadVehicle = async () => {
    try {
      setLoading(true);
      const data = await vehicleService.listings.get(id as string);
      setVehicle(data);

      // Carregar dados Fipe se disponível
      if (data.brand_id && data.model_id && data.year_model) {
        const fipe = await vehicleService.fipe.getFipePrice(
          data.brand_id, 
          data.model_id, 
          data.year_model
        );
        setFipeData(fipe);
      }
    } catch (error) {
      console.error("Error loading vehicle:", error);
      toast({
        title: "Erro ao carregar",
        description: "Não foi possível carregar os detalhes do veículo.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTestDrive = async () => {
    try {
      await vehicleService.testDrive.scheduleTestDrive({
        vehicleId: vehicle.id,
        userId: "user-id-placeholder", // Replace with actual auth user
        scheduledDatetime: testDriveDate,
        notes: "Agendado via site"
      });
      
      toast({
        title: "Agendamento realizado!",
        description: "O vendedor confirmará o horário em breve.",
      });
    } catch (error) {
      toast({
        title: "Erro ao agendar",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    }
  };

  const handleOffer = async () => {
    try {
      await vehicleService.offers.createOffer({
        vehicleId: vehicle.id,
        buyerId: "user-id-placeholder", // Replace with actual auth user
        offerAmount: parseFloat(offerAmount),
        message: "Proposta enviada via site"
      });

      toast({
        title: "Proposta enviada!",
        description: "O vendedor analisará sua oferta.",
      });
    } catch (error) {
      toast({
        title: "Erro ao enviar proposta",
        variant: "destructive",
      });
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  if (!vehicle) return <div className="min-h-screen flex items-center justify-center">Veículo não encontrado</div>;

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO 
        title={`${vehicle.vehicle_brands.name} ${vehicle.vehicle_models.name} - ${vehicle.year_model}`}
        description={`Compre ou alugue ${vehicle.vehicle_brands.name} ${vehicle.vehicle_models.name} ${vehicle.year_model}. Veículo verificado e com garantia.`}
        image={vehicle.images?.[0]}
      />
      <Header 
        onLoginClick={() => router.push("/login")}
        onCitySelect={() => {}} 
      />

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="text-sm text-gray-500 mb-6 flex gap-2">
          <Link href="/vehicles" className="hover:text-blue-600">Veículos</Link>
          <span>/</span>
          <Link href={`/vehicles?brand=${vehicle.vehicle_brands.name}`} className="hover:text-blue-600">
            {vehicle.vehicle_brands.name}
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{vehicle.vehicle_models.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gallery */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="relative aspect-video bg-gray-100">
                {vehicle.images && vehicle.images.length > 0 ? (
                  <img 
                    src={vehicle.images[activeImageIndex]} 
                    alt="Vehicle" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Car size={64} />
                  </div>
                )}
                
                {/* Badges Overlay */}
                <div className="absolute top-4 left-4 flex gap-2">
                  {vehicle.is_certified && <Badge className="bg-green-500 text-white">✓ Inspecionado</Badge>}
                  {vehicle.listing_type === 'rent' && <Badge className="bg-orange-500 text-white">Aluguel</Badge>}
                </div>
              </div>
              
              {/* Thumbnails */}
              {vehicle.images && vehicle.images.length > 1 && (
                <div className="p-4 flex gap-2 overflow-x-auto">
                  {vehicle.images.map((img: string, idx: number) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 ${
                        idx === activeImageIndex ? 'border-blue-600' : 'border-transparent'
                      }`}
                    >
                      <img src={img} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Main Info */}
            <Card>
              <CardContent className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {vehicle.vehicle_brands.name} {vehicle.vehicle_models.name}
                    </h1>
                    <p className="text-lg text-gray-600">
                      {vehicle.vehicle_versions?.name || vehicle.version}
                    </p>
                  </div>
                  <div className="text-right">
                    {vehicle.listing_type === 'sale' || vehicle.listing_type === 'both' ? (
                      <div className="mb-2">
                        <span className="text-sm text-gray-500 block">Preço de Venda</span>
                        <span className="text-3xl font-bold text-blue-600">
                          {formatPrice(vehicle.sale_price || 0)}
                        </span>
                      </div>
                    ) : null}
                    
                    {vehicle.listing_type === 'rent' || vehicle.listing_type === 'both' ? (
                      <div>
                        <span className="text-sm text-gray-500 block">Diária</span>
                        <span className="text-xl font-bold text-orange-600">
                          {formatPrice(vehicle.daily_rent_price || 0)}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Key Specs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-t border-b">
                  <div className="flex flex-col items-center text-center p-3 bg-slate-50 rounded-xl">
                    <Calendar className="w-6 h-6 text-blue-500 mb-2" />
                    <span className="text-sm text-gray-500">Ano</span>
                    <span className="font-semibold">{vehicle.year_model}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3 bg-slate-50 rounded-xl">
                    <Settings className="w-6 h-6 text-blue-500 mb-2" />
                    <span className="text-sm text-gray-500">KM</span>
                    <span className="font-semibold">{vehicle.mileage?.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3 bg-slate-50 rounded-xl">
                    <Fuel className="w-6 h-6 text-blue-500 mb-2" />
                    <span className="text-sm text-gray-500">Combustível</span>
                    <span className="font-semibold capitalize">{vehicle.fuel_type}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3 bg-slate-50 rounded-xl">
                    <Settings className="w-6 h-6 text-blue-500 mb-2" />
                    <span className="text-sm text-gray-500">Câmbio</span>
                    <span className="font-semibold capitalize">{vehicle.transmission}</span>
                  </div>
                </div>

                {/* Fipe Comparision */}
                {fipeData && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <Info className="text-blue-600 w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-blue-900">Referência Fipe</p>
                        <p className="text-sm text-blue-700">Código: {fipeData.fipeCode}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-900">{formatPrice(fipeData.price)}</p>
                      {vehicle.sale_price && (
                        <Badge variant={vehicle.sale_price < fipeData.price ? "default" : "secondary"} className="mt-1">
                          {vehicle.sale_price < fipeData.price 
                            ? `${Math.round((1 - vehicle.sale_price/fipeData.price)*100)}% abaixo da Fipe` 
                            : "Compatível com Fipe"}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Description */}
                <div className="mt-8">
                  <h3 className="text-xl font-bold mb-4">Sobre o Veículo</h3>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                    {vehicle.description}
                  </p>
                </div>

                {/* Features */}
                {vehicle.features && (
                  <div className="mt-8">
                    <h3 className="text-xl font-bold mb-4">Itens e Opcionais</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {vehicle.features.map((feature: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-gray-600">
                          <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Inspection History */}
            {vehicle.vehicle_history && vehicle.vehicle_history.length > 0 && (
              <Card>
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <History className="w-5 h-5" /> Histórico do Veículo
                  </h3>
                  <div className="space-y-6">
                    {vehicle.vehicle_history.map((event: any) => (
                      <div key={event.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-3 h-3 rounded-full bg-blue-500 mt-1.5" />
                          <div className="w-0.5 h-full bg-gray-200 mt-1" />
                        </div>
                        <div className="pb-6">
                          <p className="font-medium text-gray-900">{event.event_type}</p>
                          <p className="text-sm text-gray-500 mb-1">
                            {new Date(event.event_date).toLocaleDateString()} • {event.mileage_at_event} km
                          </p>
                          <p className="text-gray-600">{event.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Actions */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Seller Card */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-gray-200" />
                    <div>
                      <p className="font-bold">Vendedor Verificado</p>
                      <div className="flex items-center text-sm text-gray-500">
                        <MapPin className="w-3 h-3 mr-1" />
                        {vehicle.city}, {vehicle.state}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button className="w-full h-12 text-lg gap-2">
                      <MessageCircle className="w-5 h-5" />
                      Enviar Mensagem
                    </Button>
                    
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="w-full h-12 text-lg gap-2">
                          <Car className="w-5 h-5" />
                          Agendar Test Drive
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Agendar Test Drive</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                          <p>Escolha a melhor data e horário para ver o carro.</p>
                          <Input 
                            type="datetime-local" 
                            value={testDriveDate}
                            onChange={(e) => setTestDriveDate(e.target.value)}
                          />
                          <Button onClick={handleTestDrive} className="w-full">
                            Confirmar Agendamento
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="secondary" className="w-full h-12 text-lg gap-2">
                          <DollarSign className="w-5 h-5" />
                          Fazer Proposta
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Fazer Proposta</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                          <p>Qual valor você gostaria de oferecer?</p>
                          <Input 
                            type="number" 
                            placeholder="R$ 0,00"
                            value={offerAmount}
                            onChange={(e) => setOfferAmount(e.target.value)}
                          />
                          <Textarea placeholder="Mensagem opcional para o vendedor..." />
                          <Button onClick={handleOffer} className="w-full">
                            Enviar Proposta
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div className="mt-6 pt-6 border-t flex justify-between text-gray-500">
                    <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
                      <Heart className="w-4 h-4" /> Salvar
                    </button>
                    <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
                      <Share2 className="w-4 h-4" /> Compartilhar
                    </button>
                    <button className="flex items-center gap-1 hover:text-orange-500 transition-colors">
                      <AlertCircle className="w-4 h-4" /> Denunciar
                    </button>
                  </div>
                </CardContent>
              </Card>

              {/* Safety Tips */}
              <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
                <h4 className="font-bold mb-2 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" /> Dicas de Segurança
                </h4>
                <ul className="space-y-2 list-disc pl-4 opacity-90">
                  <li>Nunca faça pagamentos antecipados</li>
                  <li>Agende visitas em locais públicos</li>
                  <li>Verifique a documentação original</li>
                  <li>Faça uma vistoria mecânica</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}