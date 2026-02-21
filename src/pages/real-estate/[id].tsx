import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { realEstateService } from "@/services/realEstateService";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, Heart, Share2, MapPin, Bed, Bath, Car, Ruler, 
  Building2, Calendar, DollarSign, Shield, FileText, PawPrint,
  CheckCircle, Home, Phone, Mail, User, Clock, TrendingUp
} from "lucide-react";
import { motion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";

type Property = Database["public"]["Tables"]["properties"]["Row"];
type PropertyType = Database["public"]["Enums"]["property_type"];
type GuaranteeType = Database["public"]["Enums"]["guarantee_type"];

export default function PropertyDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const { toast } = useToast();
  
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  
  // Modais
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  
  // Formulário de Visita
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [visitNotes, setVisitNotes] = useState("");
  
  // Formulário de Proposta
  const [proposalAmount, setProposalAmount] = useState("");
  const [proposalMessage, setProposalMessage] = useState("");
  
  // Formulário de Contato
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  useEffect(() => {
    if (id) {
      loadProperty();
    }
  }, [id]);

  const loadProperty = async () => {
    setLoading(true);
    try {
      const propertyData = await realEstateService.getProperty(id as string);
      
      if (propertyData) {
        setProperty(propertyData);
        
        // TODO: Verificar se é favorito do usuário
        // const { data: { user } } = await supabase.auth.getUser();
        // if (user) {
        //   const favorite = await realEstateService.checkFavorite(user.id, id as string);
        //   setIsFavorite(!!favorite);
        // }
      } else {
        toast({
          title: "Imóvel não encontrado",
          variant: "destructive"
        });
        router.push("/real-estate");
      }
    } catch (error) {
      console.error("Erro ao carregar imóvel:", error);
      toast({
        title: "Erro ao carregar imóvel",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleScheduleVisit = async () => {
    if (!visitDate || !visitTime) {
      toast({
        title: "Preencha data e horário",
        variant: "destructive"
      });
      return;
    }

    // TODO: Implementar agendamento
    toast({
      title: "Visita agendada com sucesso!",
      description: `${visitDate} às ${visitTime}`
    });
    setShowVisitModal(false);
  };

  const handleSendProposal = async () => {
    if (!proposalAmount) {
      toast({
        title: "Informe o valor da proposta",
        variant: "destructive"
      });
      return;
    }

    // TODO: Implementar envio de proposta
    toast({
      title: "Proposta enviada!",
      description: "A imobiliária receberá sua proposta em breve."
    });
    setShowProposalModal(false);
  };

  const handleContact = async () => {
    if (!contactName || !contactEmail || !contactPhone) {
      toast({
        title: "Preencha todos os campos",
        variant: "destructive"
      });
      return;
    }

    // TODO: Implementar contato
    toast({
      title: "Mensagem enviada!",
      description: "A imobiliária entrará em contato em breve."
    });
    setShowContactModal(false);
  };

  const toggleFavorite = async () => {
    // TODO: Implementar favoritos
    setIsFavorite(!isFavorite);
    toast({
      title: isFavorite ? "Removido dos favoritos" : "Adicionado aos favoritos"
    });
  };

  const shareProperty = () => {
    if (navigator.share) {
      navigator.share({
        title: property?.title,
        text: property?.description || "",
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copiado!" });
    }
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "Consulte";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(price);
  };

  const getPropertyTypeLabel = (type: PropertyType) => {
    const labels: Record<PropertyType, string> = {
      house: "Casa",
      apartment: "Apartamento",
      condominium: "Condomínio",
      commercial: "Comercial",
      land: "Terreno",
      farm: "Chácara/Sítio",
      guesthouse: "Pousada",
      warehouse: "Galpão",
      office: "Escritório"
    };
    return labels[type] || type;
  };

  const getGuaranteeLabel = (guarantee: GuaranteeType) => {
    const labels: Record<GuaranteeType, string> = {
      guarantor: "Fiador",
      insurance: "Seguro Fiança",
      deposit: "Caução",
      credit_card: "Cartão de Crédito",
      capitalization: "Título de Capitalização",
      advance_payment: "Pagamento Antecipado"
    };
    return labels[guarantee];
  };

  const getAmenityLabel = (amenity: string) => {
    const labels: Record<string, string> = {
      pool: "Piscina",
      gym: "Academia",
      playground: "Playground",
      party_room: "Salão de Festas",
      sports_court: "Quadra",
      sauna: "Sauna",
      barbecue: "Churrasqueira",
      garden: "Jardim",
      elevator: "Elevador",
      security_24h: "Segurança 24h",
      concierge: "Portaria",
      bike_rack: "Bicicletário",
      coworking: "Coworking",
      pet_area: "Pet Place",
      playroom: "Brinquedoteca"
    };
    return labels[amenity] || amenity;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />
        <main className="container mx-auto px-4 py-8 mt-20">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-200 rounded-lg mb-6" />
            <div className="h-8 bg-gray-200 rounded w-2/3 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!property) return null;

  const images = property.image_urls || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />
      
      <main className="container mx-auto px-4 py-8 mt-20">
        {/* Breadcrumb e Ações */}
        <div className="flex justify-between items-center mb-6">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleFavorite}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={shareProperty}
            >
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Galeria de Fotos */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          {/* Imagem Principal */}
          <div className="lg:col-span-2 relative h-96 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg overflow-hidden">
            {images.length > 0 ? (
              <img
                src={images[selectedImage]}
                alt={property.title}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => setSelectedImage((selectedImage + 1) % images.length)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Home className="w-24 h-24 text-gray-300" />
              </div>
            )}
            
            {/* Badge de Status */}
            <Badge className={`absolute top-4 left-4 ${property.is_available ? "bg-green-600" : "bg-gray-600"}`}>
              {property.is_available ? "Disponível" : "Indisponível"}
            </Badge>
            
            {/* Pet-Friendly */}
            {property.accepts_pets && (
              <Badge className="absolute top-4 right-4 bg-blue-600 gap-1">
                <PawPrint className="w-3 h-3" />
                Aceita Pet
              </Badge>
            )}
          </div>

          {/* Miniaturas */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
            {images.slice(0, 4).map((img, index) => (
              <div
                key={index}
                className={`relative h-24 lg:h-28 bg-gray-100 rounded-lg overflow-hidden cursor-pointer border-2 ${
                  selectedImage === index ? "border-blue-600" : "border-transparent"
                }`}
                onClick={() => setSelectedImage(index)}
              >
                <img
                  src={img}
                  alt={`${property.title} - ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            {images.length > 4 && (
              <div className="h-24 lg:h-28 bg-gray-800/80 rounded-lg flex items-center justify-center text-white font-semibold cursor-pointer">
                +{images.length - 4} fotos
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Coluna Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cabeçalho */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">
                  {getPropertyTypeLabel(property.property_type)}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <MapPin className="w-3 h-3" />
                  {property.neighborhood}
                </Badge>
              </div>
              
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                {property.title}
              </h1>
              
              <p className="text-gray-600 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {property.address}
              </p>
            </div>

            {/* Preços */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  Valores
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {property.is_for_sale && (
                  <div className="flex justify-between items-center pb-4 border-b">
                    <span className="text-gray-600">Venda</span>
                    <span className="text-2xl font-bold text-green-600">
                      {formatPrice(property.sale_price)}
                    </span>
                  </div>
                )}
                
                {property.is_for_rent && (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Aluguel</span>
                      <span className="text-xl font-bold text-blue-600">
                        {formatPrice(property.rent_price_monthly)}/mês
                      </span>
                    </div>
                    {property.condominium_fee && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">Condomínio</span>
                        <span className="text-gray-700">
                          {formatPrice(property.condominium_fee)}/mês
                        </span>
                      </div>
                    )}
                    {property.iptu_monthly && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">IPTU</span>
                        <span className="text-gray-700">
                          {formatPrice(property.iptu_monthly)}/mês
                        </span>
                      </div>
                    )}
                  </>
                )}
                
                {property.is_for_daily_rent && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Diária</span>
                    <span className="text-xl font-bold text-purple-600">
                      {formatPrice(property.rent_price_daily)}/dia
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Características */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="w-5 h-5 text-blue-600" />
                  Características
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {property.bedrooms > 0 && (
                    <div className="flex items-center gap-2">
                      <Bed className="w-5 h-5 text-gray-600" />
                      <div>
                        <div className="font-semibold">{property.bedrooms}</div>
                        <div className="text-xs text-gray-600">Quartos</div>
                      </div>
                    </div>
                  )}
                  
                  {property.bathrooms > 0 && (
                    <div className="flex items-center gap-2">
                      <Bath className="w-5 h-5 text-gray-600" />
                      <div>
                        <div className="font-semibold">{property.bathrooms}</div>
                        <div className="text-xs text-gray-600">Banheiros</div>
                      </div>
                    </div>
                  )}
                  
                  {property.garage_spaces > 0 && (
                    <div className="flex items-center gap-2">
                      <Car className="w-5 h-5 text-gray-600" />
                      <div>
                        <div className="font-semibold">{property.garage_spaces}</div>
                        <div className="text-xs text-gray-600">Garagem</div>
                      </div>
                    </div>
                  )}
                  
                  {property.area_sqm && (
                    <div className="flex items-center gap-2">
                      <Ruler className="w-5 h-5 text-gray-600" />
                      <div>
                        <div className="font-semibold">{property.area_sqm}m²</div>
                        <div className="text-xs text-gray-600">Área</div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Descrição */}
            {property.description && (
              <Card>
                <CardHeader>
                  <CardTitle>Sobre o Imóvel</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 whitespace-pre-line">
                    {property.description}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* 🐕 DIFERENCIAL: Aceita Pet */}
            {property.accepts_pets && (
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-blue-900">
                    <PawPrint className="w-5 h-5" />
                    Pet-Friendly 🐕
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-blue-800">
                    Este imóvel aceita animais de estimação!
                  </p>
                  {property.pet_policy && (
                    <p className="text-sm text-blue-700 mt-2">
                      {property.pet_policy}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* 🏆 DIFERENCIAL: Garantias Aceitas */}
            {property.is_for_rent && property.accepted_guarantees && property.accepted_guarantees.length > 0 && (
              <Card className="border-green-200 bg-green-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-900">
                    <Shield className="w-5 h-5" />
                    Garantias Aceitas 🏆
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {property.accepted_guarantees.map((guarantee) => (
                      <Badge key={guarantee} variant="outline" className="bg-white">
                        <CheckCircle className="w-3 h-3 mr-1 text-green-600" />
                        {getGuaranteeLabel(guarantee as GuaranteeType)}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 🏆 DIFERENCIAL: Requisitos */}
            {property.is_for_rent && (property.minimum_income_multiplier || property.minimum_credit_score || property.required_documents) && (
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-900">
                    <FileText className="w-5 h-5" />
                    Requisitos para Locação 📋
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {property.minimum_income_multiplier && (
                    <div>
                      <div className="font-semibold text-orange-900">Renda Mínima</div>
                      <div className="text-orange-800">
                        {property.minimum_income_multiplier}x o valor do aluguel
                      </div>
                    </div>
                  )}
                  
                  {property.minimum_credit_score && (
                    <div>
                      <div className="font-semibold text-orange-900">Score Mínimo</div>
                      <div className="text-orange-800">
                        {property.minimum_credit_score} pontos
                      </div>
                    </div>
                  )}
                  
                  {property.required_documents && property.required_documents.length > 0 && (
                    <div>
                      <div className="font-semibold text-orange-900 mb-2">Documentos Necessários</div>
                      <ul className="list-disc list-inside text-orange-800 space-y-1">
                        {property.required_documents.map((doc, index) => (
                          <li key={index}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {property.entry_requirements && (
                    <div>
                      <div className="font-semibold text-orange-900">Requisitos Adicionais</div>
                      <div className="text-orange-800 whitespace-pre-line">
                        {property.entry_requirements}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Amenidades */}
            {property.amenities && property.amenities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-purple-600" />
                    Amenidades
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {property.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2 text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        {getAmenityLabel(amenity)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Condomínio */}
            {property.is_in_condominium && property.condominium_name && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-indigo-600" />
                    Condomínio
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-semibold text-lg">{property.condominium_name}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar - Ações */}
          <div className="space-y-4">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Interessado?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 gap-2"
                  onClick={() => setShowVisitModal(true)}
                >
                  <Calendar className="w-4 h-4" />
                  Agendar Visita
                </Button>
                
                {property.is_for_sale && (
                  <Button
                    className="w-full bg-gradient-to-r from-green-600 to-teal-600 gap-2"
                    onClick={() => setShowProposalModal(true)}
                  >
                    <DollarSign className="w-4 h-4" />
                    Fazer Proposta
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => setShowContactModal(true)}
                >
                  <Phone className="w-4 h-4" />
                  Entrar em Contato
                </Button>
              </CardContent>
            </Card>

            {/* Informações do Anunciante */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Anunciante</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  <span>Imobiliária</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>Corretor Credenciado</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Responde em até 24h</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Modal de Agendamento */}
        <Dialog open={showVisitModal} onOpenChange={setShowVisitModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Agendar Visita</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>Data</Label>
                <Input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
              
              <div>
                <Label>Horário</Label>
                <Input
                  type="time"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                />
              </div>
              
              <div>
                <Label>Observações (Opcional)</Label>
                <Textarea
                  placeholder="Ex: Prefiro horário de tarde, possuo cachorro..."
                  value={visitNotes}
                  onChange={(e) => setVisitNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowVisitModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleScheduleVisit}>
                Confirmar Agendamento
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal de Proposta */}
        <Dialog open={showProposalModal} onOpenChange={setShowProposalModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Fazer Proposta</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>Valor da Proposta (R$)</Label>
                <Input
                  type="number"
                  placeholder="Ex: 450000"
                  value={proposalAmount}
                  onChange={(e) => setProposalAmount(e.target.value)}
                />
                {property.sale_price && (
                  <p className="text-xs text-gray-500 mt-1">
                    Valor anunciado: {formatPrice(property.sale_price)}
                  </p>
                )}
              </div>
              
              <div>
                <Label>Mensagem (Opcional)</Label>
                <Textarea
                  placeholder="Ex: Tenho interesse e gostaria de negociar..."
                  value={proposalMessage}
                  onChange={(e) => setProposalMessage(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowProposalModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSendProposal}>
                Enviar Proposta
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal de Contato */}
        <Dialog open={showContactModal} onOpenChange={setShowContactModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Entrar em Contato</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>Nome Completo</Label>
                <Input
                  placeholder="Seu nome"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                />
              </div>
              
              <div>
                <Label>E-mail</Label>
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
              
              <div>
                <Label>Telefone</Label>
                <Input
                  type="tel"
                  placeholder="(11) 99999-9999"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
              
              <div>
                <Label>Mensagem</Label>
                <Textarea
                  placeholder="Gostaria de mais informações sobre o imóvel..."
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowContactModal(false)}>
                Cancelar
              </Button>
              <Button onClick={handleContact}>
                Enviar Mensagem
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}