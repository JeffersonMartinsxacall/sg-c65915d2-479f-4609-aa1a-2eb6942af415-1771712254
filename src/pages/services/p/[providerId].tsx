import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Star, Shield, Award, MapPin, Phone, Mail, 
  Calendar, Clock, CheckCircle, ChevronRight, Heart,
  MessageCircle, Camera, Play, FileText, TrendingUp,
  Users, ThumbsUp, Zap, Crown, BadgeCheck, DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Header } from "@/components/Header";
import { serviceProviders, serviceReviews, serviceBookings, servicePricing, providerPortfolio } from "@/services/onDemandService";
import { useToast } from "@/hooks/use-toast";

export default function ProviderProfilePage() {
  const router = useRouter();
  const { providerId } = router.query;
  const { toast } = useToast();

  const [provider, setProvider] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [pricing, setPricing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  // Booking form
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [bookingDescription, setBookingDescription] = useState("");
  const [bookingAddress, setBookingAddress] = useState("");

  useEffect(() => {
    if (providerId && typeof providerId === "string") {
      loadProviderData(providerId);
    }
  }, [providerId]);

  const loadProviderData = async (id: string) => {
    try {
      setLoading(true);

      // Carregar dados do prestador
      const providerData = await serviceProviders.getProvider(id);
      if (!providerData) {
        toast({
          variant: "destructive",
          title: "Prestador não encontrado",
          description: "O prestador solicitado não existe."
        });
        router.push("/services");
        return;
      }

      setProvider(providerData);

      // Carregar reviews
      const reviewsData = await serviceReviews.getProviderReviews(id);
      setReviews(reviewsData);

      // Carregar portfolio
      const portfolioData = await providerPortfolio.getProviderPortfolio(id);
      setPortfolio(portfolioData);

      // Carregar tabela de preços
      const pricingData = await servicePricing.getProviderPricing(id);
      setPricing(pricingData);

      // TODO: Verificar se é favorito do usuário
      // setIsFavorite(await serviceProviders.isFavorite(id, userId));

    } catch (error) {
      console.error("Error loading provider data:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar os dados do prestador."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!providerId || typeof providerId !== "string") return;

    if (!bookingDate || !bookingTime || !bookingDescription || !bookingAddress) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Preencha todos os campos para agendar o serviço."
      });
      return;
    }

    try {
      // TODO: Pegar userId da sessão
      const userId = "mock-user-id";

      await serviceBookings.createBooking({
        customerId: userId,
        providerId: providerId as string,
        cityId: provider.city_id,
        serviceCategory: provider.service_category,
        subcategoryId: provider.subcategory_id,
        description: bookingDescription,
        address: bookingAddress,
        scheduledDate: `${bookingDate}T${bookingTime}`
      });

      toast({
        title: "Agendamento realizado!",
        description: "O prestador receberá sua solicitação e entrará em contato."
      });

      // Limpar formulário
      setBookingDate("");
      setBookingTime("");
      setBookingDescription("");
      setBookingAddress("");

    } catch (error) {
      console.error("Error creating booking:", error);
      toast({
        variant: "destructive",
        title: "Erro ao agendar",
        description: "Não foi possível realizar o agendamento. Tente novamente."
      });
    }
  };

  const toggleFavorite = async () => {
    // TODO: Implementar toggle de favorito
    setIsFavorite(!isFavorite);
    toast({
      title: isFavorite ? "Removido dos favoritos" : "Adicionado aos favoritos",
      description: isFavorite 
        ? "Prestador removido da sua lista de favoritos."
        : "Prestador adicionado à sua lista de favoritos."
    });
  };

  const getBadgeIcon = (badge: string) => {
    switch(badge) {
      case "verified": return <Shield className="h-3 w-3" />;
      case "top_rated": return <Award className="h-3 w-3" />;
      case "pro": return <Zap className="h-3 w-3" />;
      case "elite": return <Crown className="h-3 w-3" />;
      default: return <BadgeCheck className="h-3 w-3" />;
    }
  };

  const getBadgeLabel = (badge: string) => {
    switch(badge) {
      case "verified": return "Verificado";
      case "top_rated": return "Top Rated";
      case "pro": return "Pro";
      case "elite": return "Elite";
      default: return badge;
    }
  };

  const getBadgeColor = (badge: string) => {
    switch(badge) {
      case "verified": return "bg-blue-100 text-blue-800";
      case "top_rated": return "bg-yellow-100 text-yellow-800";
      case "pro": return "bg-purple-100 text-purple-800";
      case "elite": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        onLoginClick={() => {}} 
        onCitySelect={() => {}} 
      />

      {/* Hero Section com Informações Principais */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <Link href="/services" className="text-blue-100 hover:text-white mb-4 inline-flex items-center">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Voltar para Serviços
          </Link>

          <div className="flex flex-col md:flex-row gap-6 mt-6">
            {/* Avatar e Info Principal */}
            <div className="flex-shrink-0">
              <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
                <AvatarImage src={provider.profile_photo_url || ""} alt={provider.business_name} />
                <AvatarFallback className="text-4xl bg-blue-500">
                  {provider.business_name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-4xl font-bold mb-2">{provider.business_name}</h1>
                  <p className="text-xl text-blue-100 mb-3">{provider.service_category}</p>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {provider.badges && Array.isArray(provider.badges) && provider.badges.map((badge: string) => (
                      <Badge key={badge} className={`${getBadgeColor(badge)} font-semibold`}>
                        {getBadgeIcon(badge)}
                        <span className="ml-1">{getBadgeLabel(badge)}</span>
                      </Badge>
                    ))}
                  </div>

                  {/* Rating e Estatísticas */}
                  <div className="flex flex-wrap gap-6 text-blue-100">
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold text-white text-lg">
                        {provider.rating?.toFixed(1) || "5.0"}
                      </span>
                      <span>({provider.total_reviews} avaliações)</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5" />
                      <span>{provider.completed_jobs || 0} trabalhos concluídos</span>
                    </div>

                    {provider.completion_rate && (
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        <span>{provider.completion_rate}% de conclusão</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Botões de Ação */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-white/20 border-white/30 hover:bg-white/30"
                    onClick={toggleFavorite}
                  >
                    <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="bg-white/20 border-white/30 hover:bg-white/30"
                  >
                    <MessageCircle className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Contato e Localização */}
              <div className="flex flex-wrap gap-4 mt-4 text-blue-100">
                {provider.phone && (
                  <a href={`tel:${provider.phone}`} className="flex items-center gap-2 hover:text-white">
                    <Phone className="h-4 w-4" />
                    {provider.phone}
                  </a>
                )}
                {provider.email && (
                  <a href={`mailto:${provider.email}`} className="flex items-center gap-2 hover:text-white">
                    <Mail className="h-4 w-4" />
                    {provider.email}
                  </a>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {provider.city || "Localização não informada"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Coluna Principal (2/3) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Sobre */}
            <Card>
              <CardHeader>
                <CardTitle>Sobre</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-line">
                  {provider.description || "Sem descrição disponível."}
                </p>

                {provider.specialties && provider.specialties.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-semibold mb-2">Especialidades:</h4>
                    <div className="flex flex-wrap gap-2">
                      {provider.specialties.map((specialty: string) => (
                        <Badge key={specialty} variant="secondary">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tabs de Conteúdo */}
            <Tabs defaultValue="portfolio" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="portfolio">
                  <Camera className="h-4 w-4 mr-2" />
                  Portfolio ({portfolio.length})
                </TabsTrigger>
                <TabsTrigger value="reviews">
                  <Star className="h-4 w-4 mr-2" />
                  Avaliações ({reviews.length})
                </TabsTrigger>
                <TabsTrigger value="pricing">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Preços ({pricing.length})
                </TabsTrigger>
              </TabsList>

              {/* Portfolio */}
              <TabsContent value="portfolio" className="mt-6">
                {portfolio.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-gray-500">
                      <Camera className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Nenhum trabalho no portfolio ainda.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {portfolio.map((item) => (
                      <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="relative h-64 bg-gray-100">
                          {item.images && item.images.length > 0 ? (
                            <img 
                              src={item.images[0]} 
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <Camera className="h-12 w-12" />
                            </div>
                          )}
                          {item.images && item.images.length > 1 && (
                            <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded text-sm">
                              +{item.images.length - 1} fotos
                            </div>
                          )}
                        </div>
                        <CardContent className="p-4">
                          <h4 className="font-semibold mb-1">{item.title}</h4>
                          {item.description && (
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Reviews */}
              <TabsContent value="reviews" className="mt-6">
                {reviews.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-gray-500">
                      <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Nenhuma avaliação ainda.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <Card key={review.id}>
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <Avatar>
                              <AvatarImage src={review.profiles?.avatar_url || ""} />
                              <AvatarFallback>
                                {review.profiles?.full_name?.charAt(0) || "U"}
                              </AvatarFallback>
                            </Avatar>

                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <div>
                                  <h4 className="font-semibold">
                                    {review.profiles?.full_name || "Usuário Anônimo"}
                                  </h4>
                                  <p className="text-sm text-gray-500">
                                    {new Date(review.created_at).toLocaleDateString("pt-BR")}
                                  </p>
                                </div>

                                <div className="flex items-center gap-1">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`h-4 w-4 ${
                                        star <= review.overall_rating
                                          ? "fill-yellow-400 text-yellow-400"
                                          : "text-gray-300"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>

                              {review.comment && (
                                <p className="text-gray-700 mb-3">{review.comment}</p>
                              )}

                              {review.pros && review.pros.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3">
                                  {review.pros.map((pro: string) => (
                                    <Badge key={pro} variant="secondary" className="bg-green-100 text-green-800">
                                      <ThumbsUp className="h-3 w-3 mr-1" />
                                      {pro}
                                    </Badge>
                                  ))}
                                </div>
                              )}

                              {review.is_verified_booking && (
                                <Badge variant="outline" className="text-blue-600 border-blue-600">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Agendamento Verificado
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Pricing */}
              <TabsContent value="pricing" className="mt-6">
                {pricing.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-gray-500">
                      <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Tabela de preços não informada.</p>
                      <p className="text-sm mt-2">Entre em contato para consultar valores.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {pricing.map((item) => (
                      <Card key={item.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-semibold text-lg mb-1">{item.service_name}</h4>
                              {item.description && (
                                <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                              )}
                              <Badge variant="outline" className="text-xs">
                                por {item.unit}
                              </Badge>
                            </div>

                            <div className="text-right">
                              {item.min_price && item.max_price && item.min_price !== item.max_price ? (
                                <div>
                                  <p className="text-2xl font-bold text-blue-600">
                                    R$ {item.min_price.toFixed(2)} - {item.max_price.toFixed(2)}
                                  </p>
                                  <p className="text-xs text-gray-500">faixa de preço</p>
                                </div>
                              ) : (
                                <div>
                                  <p className="text-2xl font-bold text-blue-600">
                                    R$ {item.base_price.toFixed(2)}
                                  </p>
                                  <p className="text-xs text-gray-500">preço base</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {/* Garantia de Satisfação */}
            <Card className="border-2 border-green-200 bg-green-50">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="bg-green-600 text-white p-3 rounded-full">
                    <Shield className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-green-900 mb-2">
                      Garantia de Satisfação
                    </h3>
                    <p className="text-green-800 mb-3">
                      Todos os serviços contratados pela plataforma incluem:
                    </p>
                    <ul className="space-y-2 text-green-700">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        Garantia de reembolso se não satisfeito
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        Seguro de responsabilidade civil
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        Suporte dedicado para resolução de problemas
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        Pagamento só é liberado após conclusão do serviço
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar (1/3) - Agendamento e Informações */}
          <div className="space-y-6">
            {/* Card de Agendamento */}
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Agendar Serviço</CardTitle>
                <CardDescription>
                  Solicite um orçamento sem compromisso
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Data</Label>
                  <Input
                    id="date"
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time">Horário</Label>
                  <Input
                    id="time"
                    type="time"
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Endereço</Label>
                  <Input
                    id="address"
                    placeholder="Rua, número, bairro..."
                    value={bookingAddress}
                    onChange={(e) => setBookingAddress(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição do Serviço</Label>
                  <Textarea
                    id="description"
                    placeholder="Descreva o que você precisa..."
                    rows={4}
                    value={bookingDescription}
                    onChange={(e) => setBookingDescription(e.target.value)}
                  />
                </div>

                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleBooking}
                >
                  <Calendar className="h-5 w-5 mr-2" />
                  Solicitar Agendamento
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  O prestador receberá sua solicitação e entrará em contato para confirmar.
                </p>
              </CardContent>
            </Card>

            {/* Estatísticas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Estatísticas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="h-5 w-5" />
                    <span className="text-sm">Clientes atendidos</span>
                  </div>
                  <span className="font-bold">{provider.total_reviews || 0}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <CheckCircle className="h-5 w-5" />
                    <span className="text-sm">Taxa de conclusão</span>
                  </div>
                  <span className="font-bold">{provider.completion_rate || 0}%</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="h-5 w-5" />
                    <span className="text-sm">Tempo de resposta</span>
                  </div>
                  <span className="font-bold">{provider.response_time_hours || 2}h</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <TrendingUp className="h-5 w-5" />
                    <span className="text-sm">Na plataforma desde</span>
                  </div>
                  <span className="font-bold">
                    {new Date(provider.created_at).getFullYear()}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Certificações */}
            {provider.certifications && provider.certifications.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Certificações</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {provider.certifications.map((cert: any) => (
                    <div key={cert.id} className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{cert.certification_name}</p>
                        <p className="text-xs text-gray-500">{cert.certification_type}</p>
                      </div>
                      {cert.is_verified && (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}