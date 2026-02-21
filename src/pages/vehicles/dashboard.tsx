import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Header } from "@/components/Header";
import { SEO } from "@/components/SEO";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { vehicleService } from "@/services/vehicleService";
import { supabase } from "@/integrations/supabase/client";
import { Car, Eye, Edit, Trash2, Plus, DollarSign } from "lucide-react";

export default function VehicleDashboard() {
  const router = useRouter();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  const checkAuthAndLoad = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadListings(user.id);
  };

  const loadListings = async (userId: string) => {
    try {
      const data = await vehicleService.listings.getUserListings(userId);
      setListings(data);
    } catch (error) {
      console.error("Error loading listings:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO title="Meus Veículos" description="Gerencie seus anúncios de veículos" />
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Meus Anúncios</h1>
          <Link href="/vehicles/sell">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Anunciar Veículo
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Veículos Ativos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{listings.filter(l => l.status === 'active').length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Total Visualizações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {listings.reduce((acc, curr) => acc + (curr.views_count || 0), 0)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">Propostas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="active" className="w-full">
          <TabsList>
            <TabsTrigger value="active">Ativos</TabsTrigger>
            <TabsTrigger value="sold">Vendidos/Alugados</TabsTrigger>
            <TabsTrigger value="paused">Pausados</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-6">
            {loading ? (
              <div>Carregando...</div>
            ) : listings.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-dashed">
                <Car className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                <h3 className="text-lg font-medium text-gray-900">Nenhum veículo anunciado</h3>
                <p className="text-gray-500 mb-4">Comece a vender hoje mesmo.</p>
                <Link href="/vehicles/sell">
                  <Button variant="outline">Anunciar Agora</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {listings.map((item) => (
                  <Card key={item.id} className="overflow-hidden">
                    <div className="flex flex-col md:flex-row">
                      <div className="w-full md:w-48 h-32 bg-gray-200">
                        {item.images?.[0] ? (
                          <img src={item.images[0]} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Car className="text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 p-6 flex flex-col md:flex-row justify-between items-start md:items-center">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">
                              {item.vehicle_brands?.name} {item.vehicle_models?.name}
                            </h3>
                            <Badge variant={item.status === 'active' ? 'default' : 'secondary'}>
                              {item.status}
                            </Badge>
                          </div>
                          <p className="text-gray-600 text-sm mb-2">{item.version_name || item.version}</p>
                          <div className="flex gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1"><Eye size={14} /> {item.views_count || 0} views</span>
                            <span className="flex items-center gap-1"><DollarSign size={14} /> 
                              {item.listing_type === 'sale' ? `R$ ${item.sale_price}` : `R$ ${item.daily_rent_price}/dia`}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-4 md:mt-0">
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4 mr-2" /> Editar
                          </Button>
                          <Button variant="destructive" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Link href={`/vehicles/${item.id}`}>
                            <Button size="sm">Ver Página</Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}