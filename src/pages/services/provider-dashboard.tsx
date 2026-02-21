import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Star, Shield, Award, Calendar, Clock, 
  CheckCircle, DollarSign, TrendingUp, Users, MessageCircle,
  Camera, FileText, Settings, Plus, Edit2, Trash2, Eye,
  BadgeCheck, Zap, Crown, Target, BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Header } from "@/components/Header";
import { serviceProviders, serviceBookings, servicePricing, providerPortfolio, providerBadges } from "@/services/onDemandService";
import { useToast } from "@/hooks/use-toast";

export default function ProviderDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [provider, setProvider] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [pricing, setPricing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modais
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [addPortfolioOpen, setAddPortfolioOpen] = useState(false);
  const [addPricingOpen, setAddPricingOpen] = useState(false);

  // Formulários
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [portfolioTitle, setPortfolioTitle] = useState("");
  const [portfolioDescription, setPortfolioDescription] = useState("");
  const [pricingService, setPricingService] = useState("");
  const [pricingUnit, setPricingUnit] = useState("hora");
  const [pricingPrice, setPricingPrice] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      // TODO: Pegar providerId do usuário logado
      const providerId = "mock-provider-id";

      // Carregar dados do prestador
      const providerData = await serviceProviders.getProvider(providerId);
      if (!providerData) {
        toast({
          variant: "destructive",
          title: "Perfil não encontrado",
          description: "Você precisa criar um perfil de prestador primeiro."
        });
        return;
      }

      setProvider(providerData);
      setBusinessName(providerData.business_name);
      setDescription(providerData.description || "");
      setPhone(providerData.phone);

      // Carregar estatísticas
      const statsData = await serviceProviders.getProviderStats(providerId);
      setStats(statsData);

      // Carregar agendamentos
      const bookingsData = await serviceBookings.getProviderBookings(providerId);
      setBookings(bookingsData);

      // Carregar portfolio
      const portfolioData = await providerPortfolio.getProviderPortfolio(providerId);
      setPortfolio(portfolioData);

      // Carregar preços
      const pricingData = await servicePricing.getProviderPricing(providerId);
      setPricing(pricingData);

    } catch (error) {
      console.error("Error loading dashboard:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar dashboard",
        description: "Não foi possível carregar os dados do prestador."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!provider) return;

    try {
      await serviceProviders.updateProvider(provider.id, {
        business_name: businessName,
        description,
        phone
      });

      toast({
        title: "Perfil atualizado!",
        description: "Suas informações foram atualizadas com sucesso."
      });

      setEditProfileOpen(false);
      loadDashboard();
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar o perfil."
      });
    }
  };

  const handleAddPortfolio = async () => {
    if (!provider) return;

    if (!portfolioTitle) {
      toast({
        variant: "destructive",
        title: "Título obrigatório",
        description: "Informe um título para o trabalho."
      });
      return;
    }

    try {
      await providerPortfolio.addPortfolioItem({
        providerId: provider.id,
        title: portfolioTitle,
        description: portfolioDescription,
        imageUrls: [] // TODO: Upload de imagens
      });

      toast({
        title: "Trabalho adicionado!",
        description: "O trabalho foi adicionado ao seu portfolio."
      });

      setAddPortfolioOpen(false);
      setPortfolioTitle("");
      setPortfolioDescription("");
      loadDashboard();
    } catch (error) {
      console.error("Error adding portfolio:", error);
      toast({
        variant: "destructive",
        title: "Erro ao adicionar",
        description: "Não foi possível adicionar ao portfolio."
      });
    }
  };

  const handleAddPricing = async () => {
    if (!provider) return;

    if (!pricingService || !pricingPrice) {
      toast({
        variant: "destructive",
        title: "Campos obrigatórios",
        description: "Preencha o serviço e o preço."
      });
      return;
    }

    try {
      await servicePricing.createServicePricing({
        providerId: provider.id,
        serviceName: pricingService,
        unit: pricingUnit,
        basePrice: parseFloat(pricingPrice)
      });

      toast({
        title: "Preço adicionado!",
        description: "O serviço foi adicionado à sua tabela de preços."
      });

      setAddPricingOpen(false);
      setPricingService("");
      setPricingPrice("");
      loadDashboard();
    } catch (error) {
      console.error("Error adding pricing:", error);
      toast({
        variant: "destructive",
        title: "Erro ao adicionar",
        description: "Não foi possível adicionar o preço."
      });
    }
  };

  const handleUpdateBookingStatus = async (bookingId: string, status: string) => {
    try {
      await serviceBookings.updateBookingStatus(bookingId, status);

      toast({
        title: "Status atualizado!",
        description: `Agendamento ${status === "confirmed" ? "confirmado" : status === "completed" ? "concluído" : "cancelado"}.`
      });

      loadDashboard();
    } catch (error) {
      console.error("Error updating booking:", error);
      toast({
        variant: "destructive",
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar o status."
      });
    }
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

  const getStatusLabel = (status: string) => {
    switch(status) {
      case "pending": return "Pendente";
      case "confirmed": return "Confirmado";
      case "in_progress": return "Em Andamento";
      case "completed": return "Concluído";
      case "cancelled": return "Cancelado";
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "confirmed": return "bg-blue-100 text-blue-800";
      case "in_progress": return "bg-purple-100 text-purple-800";
      case "completed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Perfil não encontrado</CardTitle>
            <CardDescription>
              Você precisa criar um perfil de prestador de serviços.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/services/register-provider")}>
              Criar Perfil de Prestador
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        onLoginClick={() => {}} 
        onCitySelect={() => {}} 
      />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Link href="/services" className="text-blue-100 hover:text-white mb-4 inline-flex items-center">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Voltar para Serviços
          </Link>

          <div className="flex items-center gap-6 mt-4">
            <Avatar className="h-20 w-20 border-4 border-white">
              <AvatarImage src={provider.profile_photo_url || ""} alt={provider.business_name} />
              <AvatarFallback className="text-2xl bg-blue-500">
                {provider.business_name.charAt(0)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{provider.business_name}</h1>
              <p className="text-blue-100 mb-3">{provider.service_category}</p>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-3">
                {provider.badges && Array.isArray(provider.badges) && provider.badges.map((badge: string) => (
                  <Badge key={badge} className={`${getBadgeColor(badge)} font-semibold`}>
                    {getBadgeIcon(badge)}
                    <span className="ml-1">{getBadgeLabel(badge)}</span>
                  </Badge>
                ))}
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4 text-blue-100">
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
              </div>
            </div>

            <Button
              variant="outline"
              className="bg-white/20 border-white/30 hover:bg-white/30"
              onClick={() => setEditProfileOpen(true)}
            >
              <Settings className="h-4 w-4 mr-2" />
              Editar Perfil
            </Button>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Estatísticas */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Avaliação</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {provider.rating?.toFixed(1) || "5.0"}
                  </p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <Star className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Trabalhos</p>
                  <p className="text-3xl font-bold text-green-600">
                    {provider.completed_jobs || 0}
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Agendamentos</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {stats?.scheduledBookings || 0}
                  </p>
                </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Taxa de Conclusão</p>
                  <p className="text-3xl font-bold text-yellow-600">
                    {provider.completion_rate || 0}%
                  </p>
                </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <Target className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="bookings" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="bookings">
              <Calendar className="h-4 w-4 mr-2" />
              Agendamentos
            </TabsTrigger>
            <TabsTrigger value="portfolio">
              <Camera className="h-4 w-4 mr-2" />
              Portfolio
            </TabsTrigger>
            <TabsTrigger value="pricing">
              <DollarSign className="h-4 w-4 mr-2" />
              Preços
            </TabsTrigger>
            <TabsTrigger value="stats">
              <BarChart3 className="h-4 w-4 mr-2" />
              Estatísticas
            </TabsTrigger>
          </TabsList>

          {/* Agendamentos */}
          <TabsContent value="bookings" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Próximos Agendamentos</CardTitle>
                <CardDescription>
                  Gerencie seus agendamentos pendentes e confirmados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Nenhum agendamento no momento</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <Card key={booking.id} className="border-2">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start gap-4">
                              <Avatar>
                                <AvatarImage src={booking.profiles?.avatar_url || ""} />
                                <AvatarFallback>
                                  {booking.profiles?.full_name?.charAt(0) || "C"}
                                </AvatarFallback>
                              </Avatar>

                              <div>
                                <h4 className="font-semibold text-lg">
                                  {booking.profiles?.full_name || "Cliente"}
                                </h4>
                                <p className="text-sm text-gray-500">
                                  {booking.profiles?.phone}
                                </p>
                                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                                  <Calendar className="h-4 w-4" />
                                  {new Date(booking.scheduled_date).toLocaleDateString("pt-BR")}
                                  <Clock className="h-4 w-4 ml-2" />
                                  {booking.scheduled_time || "Horário não definido"}
                                </div>
                              </div>
                            </div>

                            <Badge className={getBadgeColor(booking.status)}>
                              {getStatusLabel(booking.status)}
                            </Badge>
                          </div>

                          <div className="bg-gray-50 p-4 rounded-lg mb-4">
                            <h5 className="font-semibold mb-2">Descrição do Serviço:</h5>
                            <p className="text-gray-700">{booking.description}</p>
                          </div>

                          <div className="mb-4">
                            <h5 className="font-semibold mb-2">Endereço:</h5>
                            <p className="text-gray-700">{booking.address}</p>
                          </div>

                          {booking.estimated_price && (
                            <div className="mb-4">
                              <h5 className="font-semibold mb-2">Valor Estimado:</h5>
                              <p className="text-2xl font-bold text-green-600">
                                R$ {booking.estimated_price.toFixed(2)}
                              </p>
                            </div>
                          )}

                          {booking.status === "pending" && (
                            <div className="flex gap-2">
                              <Button
                                onClick={() => handleUpdateBookingStatus(booking.id, "confirmed")}
                                className="flex-1"
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Confirmar
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => handleUpdateBookingStatus(booking.id, "cancelled")}
                              >
                                Recusar
                              </Button>
                            </div>
                          )}

                          {booking.status === "confirmed" && (
                            <Button
                              onClick={() => handleUpdateBookingStatus(booking.id, "in_progress")}
                              className="w-full"
                            >
                              Iniciar Trabalho
                            </Button>
                          )}

                          {booking.status === "in_progress" && (
                            <Button
                              onClick={() => handleUpdateBookingStatus(booking.id, "completed")}
                              className="w-full bg-green-600 hover:bg-green-700"
                            >
                              Concluir Trabalho
                            </Button>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Portfolio */}
          <TabsContent value="portfolio" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Meu Portfolio</CardTitle>
                    <CardDescription>
                      Mostre seus melhores trabalhos
                    </CardDescription>
                  </div>
                  <Button onClick={() => setAddPortfolioOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Trabalho
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {portfolio.length === 0 ? (
                  <div className="text-center py-12">
                    <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Nenhum trabalho no portfolio</p>
                    <Button onClick={() => setAddPortfolioOpen(true)}>
                      Adicionar Primeiro Trabalho
                    </Button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-3 gap-4">
                    {portfolio.map((item) => (
                      <Card key={item.id} className="overflow-hidden">
                        <div className="relative h-48 bg-gray-100">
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
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preços */}
          <TabsContent value="pricing" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Tabela de Preços</CardTitle>
                    <CardDescription>
                      Defina seus preços de forma transparente
                    </CardDescription>
                  </div>
                  <Button onClick={() => setAddPricingOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Serviço
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {pricing.length === 0 ? (
                  <div className="text-center py-12">
                    <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">Nenhum serviço na tabela</p>
                    <Button onClick={() => setAddPricingOpen(true)}>
                      Adicionar Primeiro Serviço
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pricing.map((item) => (
                      <Card key={item.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-semibold text-lg mb-1">
                                {item.service_name}
                              </h4>
                              {item.description && (
                                <p className="text-sm text-gray-600 mb-2">
                                  {item.description}
                                </p>
                              )}
                              <Badge variant="outline" className="text-xs">
                                por {item.unit}
                              </Badge>
                            </div>

                            <div className="text-right">
                              <p className="text-2xl font-bold text-blue-600">
                                R$ {item.base_price.toFixed(2)}
                              </p>
                              <p className="text-xs text-gray-500">preço base</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Estatísticas */}
          <TabsContent value="stats" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Desempenho Geral</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Avaliação Média</span>
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold text-lg">
                        {provider.rating?.toFixed(1) || "5.0"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total de Avaliações</span>
                    <span className="font-bold text-lg">
                      {provider.total_reviews || 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Trabalhos Concluídos</span>
                    <span className="font-bold text-lg">
                      {provider.completed_jobs || 0}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Taxa de Conclusão</span>
                    <span className="font-bold text-lg text-green-600">
                      {provider.completion_rate || 0}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Tempo de Resposta</span>
                    <span className="font-bold text-lg">
                      {provider.response_time_hours || 2}h
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Badges e Conquistas</CardTitle>
                </CardHeader>
                <CardContent>
                  {provider.badges && provider.badges.length > 0 ? (
                    <div className="space-y-3">
                      {provider.badges.map((badge: string) => (
                        <div
                          key={badge}
                          className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <div className={`p-2 rounded-full ${getBadgeColor(badge)}`}>
                            {getBadgeIcon(badge)}
                          </div>
                          <div>
                            <p className="font-semibold">{getBadgeLabel(badge)}</p>
                            <p className="text-sm text-gray-500">
                              {badge === "verified" && "Documentos verificados"}
                              {badge === "top_rated" && "Entre os melhores avaliados"}
                              {badge === "pro" && "Profissional certificado"}
                              {badge === "elite" && "Excelência em serviços"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Nenhum badge conquistado ainda</p>
                      <p className="text-sm text-gray-400 mt-2">
                        Continue prestando serviços de qualidade para ganhar badges!
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Modal Editar Perfil */}
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Perfil</DialogTitle>
            <DialogDescription>
              Atualize suas informações profissionais
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="businessName">Nome do Negócio</Label>
              <Input
                id="businessName"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditProfileOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateProfile}>
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Adicionar Portfolio */}
      <Dialog open={addPortfolioOpen} onOpenChange={setAddPortfolioOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar ao Portfolio</DialogTitle>
            <DialogDescription>
              Mostre um trabalho que você realizou
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="portfolioTitle">Título do Trabalho</Label>
              <Input
                id="portfolioTitle"
                placeholder="Ex: Instalação de Ar Condicionado"
                value={portfolioTitle}
                onChange={(e) => setPortfolioTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolioDescription">Descrição (opcional)</Label>
              <Textarea
                id="portfolioDescription"
                rows={3}
                placeholder="Descreva o trabalho realizado..."
                value={portfolioDescription}
                onChange={(e) => setPortfolioDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Fotos</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">Arraste fotos ou clique para selecionar</p>
                <p className="text-sm text-gray-400">Até 5 fotos</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddPortfolioOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddPortfolio}>
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Adicionar Preço */}
      <Dialog open={addPricingOpen} onOpenChange={setAddPricingOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Serviço</DialogTitle>
            <DialogDescription>
              Defina um novo serviço e seu preço
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pricingService">Nome do Serviço</Label>
              <Input
                id="pricingService"
                placeholder="Ex: Instalação de Ar Condicionado"
                value={pricingService}
                onChange={(e) => setPricingService(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricingUnit">Unidade</Label>
              <Select value={pricingUnit} onValueChange={setPricingUnit}>
                <SelectTrigger id="pricingUnit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hora">Por Hora</SelectItem>
                  <SelectItem value="dia">Por Dia</SelectItem>
                  <SelectItem value="serviço">Por Serviço</SelectItem>
                  <SelectItem value="m²">Por m²</SelectItem>
                  <SelectItem value="unidade">Por Unidade</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricingPrice">Preço Base (R$)</Label>
              <Input
                id="pricingPrice"
                type="number"
                step="0.01"
                placeholder="0,00"
                value={pricingPrice}
                onChange={(e) => setPricingPrice(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAddPricingOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddPricing}>
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}