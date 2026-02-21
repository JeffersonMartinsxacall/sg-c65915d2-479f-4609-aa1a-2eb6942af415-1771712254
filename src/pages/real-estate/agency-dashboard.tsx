import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { realEstateService } from "@/services/realEstateService";
import { useToast } from "@/hooks/use-toast";
import { 
  Building2, Plus, Eye, Edit, Trash2, Calendar, FileText, 
  TrendingUp, Home, Clock, CheckCircle, XCircle, PawPrint,
  MapPin, Bed, Bath, Car, User
} from "lucide-react";
import { motion } from "framer-motion";
import type { Database } from "@/integrations/supabase/types";

type Property = Database["public"]["Tables"]["properties"]["Row"];
type PropertyVisit = Database["public"]["Tables"]["property_visits"]["Row"];
type PropertyProposal = Database["public"]["Tables"]["property_proposals"]["Row"];

export default function AgencyDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("properties");
  const [properties, setProperties] = useState<Property[]>([]);
  const [visits, setVisits] = useState<PropertyVisit[]>([]);
  const [proposals, setProposals] = useState<PropertyProposal[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estatísticas
  const [stats, setStats] = useState({
    totalProperties: 0,
    activeListings: 0,
    totalVisits: 0,
    scheduledVisits: 0,
    totalProposals: 0,
    pendingProposals: 0
  });
  
  // Modal de edição
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // TODO: Pegar agencyId do contexto do usuário
      const agencyId = "temp-agency-id";
      
      const [propertiesData, statsData] = await Promise.all([
        realEstateService.getAgencyProperties(agencyId),
        realEstateService.getAgencyStats(agencyId)
      ]);
      
      setProperties(propertiesData);
      setStats(statsData);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      toast({
        title: "Erro ao carregar dados",
        description: "Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm("Tem certeza que deseja excluir este imóvel?")) return;
    
    const success = await realEstateService.deleteProperty(propertyId);
    
    if (success) {
      toast({ title: "Imóvel excluído com sucesso!" });
      loadData();
    } else {
      toast({
        title: "Erro ao excluir",
        description: "Tente novamente.",
        variant: "destructive"
      });
    }
  };

  const handleToggleAvailability = async (property: Property) => {
    const success = await realEstateService.updateProperty(property.id, {
      is_available: !property.is_available
    });
    
    if (success) {
      toast({ 
        title: property.is_available ? "Imóvel marcado como indisponível" : "Imóvel marcado como disponível" 
      });
      loadData();
    }
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "Consulte";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(price);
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              🏢 Dashboard da Imobiliária
            </h1>
            <p className="text-gray-600">Gerencie seus imóveis, visitas e propostas</p>
          </div>
          
          <Button 
            onClick={() => router.push("/real-estate/add-property")}
            className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600"
          >
            <Plus className="w-5 h-5" />
            Adicionar Imóvel
          </Button>
        </div>

        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total de Imóveis
              </CardTitle>
              <Home className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.totalProperties}</div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.activeListings} ativos
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Visitas Agendadas
              </CardTitle>
              <Calendar className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.scheduledVisits}</div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.totalVisits} total de visitas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Propostas Pendentes
              </CardTitle>
              <FileText className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.pendingProposals}</div>
              <p className="text-xs text-gray-500 mt-1">
                {stats.totalProposals} total de propostas
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-2xl grid-cols-3">
            <TabsTrigger value="properties">
              <Home className="w-4 h-4 mr-2" />
              Imóveis
            </TabsTrigger>
            <TabsTrigger value="visits">
              <Calendar className="w-4 h-4 mr-2" />
              Visitas
            </TabsTrigger>
            <TabsTrigger value="proposals">
              <FileText className="w-4 h-4 mr-2" />
              Propostas
            </TabsTrigger>
          </TabsList>

          {/* Tab: Imóveis */}
          <TabsContent value="properties" className="mt-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="h-48 bg-gray-200 animate-pulse" />
                    <CardContent className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 bg-gray-200 animate-pulse rounded w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : properties.length === 0 ? (
              <Card className="p-12 text-center">
                <Building2 className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Nenhum imóvel cadastrado
                </h3>
                <p className="text-gray-500 mb-4">
                  Comece adicionando seu primeiro imóvel
                </p>
                <Button onClick={() => router.push("/real-estate/add-property")}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Imóvel
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <motion.div
                    key={property.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="group"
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
                        
                        {/* Badge de Status */}
                        <Badge 
                          className={`absolute top-3 left-3 ${
                            property.is_available 
                              ? "bg-green-600" 
                              : "bg-gray-600"
                          }`}
                        >
                          {property.is_available ? "Disponível" : "Indisponível"}
                        </Badge>

                        {/* Pet-Friendly */}
                        {property.accepts_pets && (
                          <Badge className="absolute top-3 right-3 bg-blue-600 gap-1">
                            <PawPrint className="w-3 h-3" />
                            Pet-Friendly
                          </Badge>
                        )}

                        {/* Ações (aparecem no hover) */}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <Button
                            size="icon"
                            variant="secondary"
                            onClick={() => router.push(`/real-estate/${property.id}`)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="secondary"
                            onClick={() => {
                              setEditingProperty(property);
                              setShowEditModal(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() => handleDeleteProperty(property.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <CardContent className="p-4">
                        {/* Título */}
                        <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-1">
                          {property.title}
                        </h3>

                        {/* Tipo */}
                        <Badge variant="outline" className="mb-2">
                          {getPropertyTypeLabel(property.property_type)}
                        </Badge>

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
                        </div>

                        {/* Preços */}
                        <div className="border-t pt-3">
                          {property.is_for_sale && (
                            <div className="text-lg font-bold text-blue-600">
                              Venda: {formatPrice(property.sale_price)}
                            </div>
                          )}
                          {property.is_for_rent && (
                            <div className="text-sm text-gray-600">
                              Aluguel: {formatPrice(property.rent_price_monthly)}/mês
                            </div>
                          )}
                          {property.is_for_daily_rent && (
                            <div className="text-sm text-gray-600">
                              Diária: {formatPrice(property.rent_price_daily)}
                            </div>
                          )}
                        </div>

                        {/* Ações Rápidas */}
                        <div className="flex gap-2 mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            onClick={() => handleToggleAvailability(property)}
                          >
                            {property.is_available ? "Marcar Indisponível" : "Marcar Disponível"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Tab: Visitas */}
          <TabsContent value="visits" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Visitas Agendadas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Em desenvolvimento...</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Propostas */}
          <TabsContent value="proposals" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Propostas Recebidas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-500">Em desenvolvimento...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}