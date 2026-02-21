import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, MapPin, Star, Shield, Award, ChevronRight, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { serviceCategories, serviceProviders } from "@/services/onDemandService";
import { useToast } from "@/hooks/use-toast";

// Mocks para preencher visualmente enquanto não há dados
const MOCK_CATEGORIES = [
  { id: "1", name: "Limpeza", icon: "🧹", slug: "limpeza", count: 120 },
  { id: "2", name: "Reformas", icon: "🔨", slug: "reformas", count: 85 },
  { id: "3", name: "Beleza", icon: "💇‍♀️", slug: "beleza", count: 200 },
  { id: "4", name: "Aulas", icon: "📚", slug: "aulas", count: 50 },
  { id: "5", name: "Tecnologia", icon: "💻", slug: "tecnologia", count: 45 },
  { id: "6", name: "Eventos", icon: "🎉", slug: "eventos", count: 30 },
];

export default function ServicesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [categories, setCategories] = useState<any[]>([]);
  const [topProviders, setTopProviders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      // Carregar categorias e prestadores reais
      const cats = await serviceCategories.getMainCategories();
      const providers = await serviceProviders.searchProviders({ 
        limit: 4, 
        minRating: 4.5,
        isVerified: true 
      });

      setCategories(cats.length > 0 ? cats : MOCK_CATEGORIES);
      setTopProviders(providers);
    } catch (error) {
      console.error("Error loading services data:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar as categorias de serviços."
      });
      setCategories(MOCK_CATEGORIES);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/services/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        onLoginClick={() => {}} 
        onCitySelect={() => {}} 
      />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold"
          >
            Encontre profissionais de confiança
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-blue-100"
          >
            Serviços verificados, avaliados e com garantia de qualidade.
          </motion.p>

          <motion.form 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSearch}
            className="flex gap-2 max-w-2xl mx-auto bg-white p-2 rounded-lg shadow-lg mt-8"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <Input 
                type="text"
                placeholder="O que você precisa? Ex: Eletricista, Faxina..."
                className="pl-10 border-none shadow-none focus-visible:ring-0 text-gray-800"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button type="submit" size="lg" className="bg-blue-600 hover:bg-blue-700">
              Buscar
            </Button>
          </motion.form>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-12 space-y-16">
        {/* Categorias */}
        <section>
          <div className="flex justify-between items-end mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Categorias</h2>
              <p className="text-gray-500 mt-1">Explore nossos serviços por categoria</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <Link href={`/services/${category.slug || category.id}`} key={category.id}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-100 text-center group h-full flex flex-col items-center justify-center gap-3"
                >
                  <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                    {category.icon || "🔧"}
                  </div>
                  <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                    {category.name}
                  </h3>
                </motion.div>
              </Link>
            ))}
          </div>
        </section>

        {/* Como Funciona - Diferenciais */}
        <section className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-gray-100">
          <h2 className="text-3xl font-bold text-center mb-12">Por que contratar aqui?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-blue-600">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Profissionais Verificados</h3>
              <p className="text-gray-600">
                Todos os prestadores passam por rigorosa verificação de documentos e antecedentes.
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-yellow-600">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Garantia de Qualidade</h3>
              <p className="text-gray-600">
                Sistema de avaliação transparente e garantia de refazimento ou reembolso.
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto text-green-600">
                <Star className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold">Os Melhores Avaliados</h3>
              <p className="text-gray-600">
                Badges de excelência para os profissionais Top Rated e Elite da plataforma.
              </p>
            </div>
          </div>
        </section>

        {/* Profissionais em Destaque */}
        {topProviders.length > 0 && (
          <section>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Profissionais em Destaque</h2>
              <Link href="/services/search?sort=rating" className="text-blue-600 hover:text-blue-700 font-medium flex items-center">
                Ver todos <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {topProviders.map((provider) => (
                <Link href={`/services/p/${provider.id}`} key={provider.id}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-gray-100">
                    <div className="relative h-48 bg-gray-100 rounded-t-xl overflow-hidden">
                      {provider.profile_photo_url ? (
                        <img 
                          src={provider.profile_photo_url} 
                          alt={provider.business_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
                          <span className="text-4xl">👤</span>
                        </div>
                      )}
                      {provider.is_verified && (
                        <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-md">
                          <Shield className="h-3 w-3" /> Verificado
                        </div>
                      )}
                    </div>
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <div className="bg-blue-50 text-blue-700 text-xs font-semibold px-2 py-1 rounded">
                          {provider.service_category || "Serviços Gerais"}
                        </div>
                        <div className="flex items-center text-yellow-500 text-sm font-bold">
                          <Star className="h-4 w-4 fill-current mr-1" />
                          {provider.rating?.toFixed(1) || "5.0"}
                          <span className="text-gray-400 font-normal ml-1">({provider.total_reviews})</span>
                        </div>
                      </div>
                      
                      <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">
                        {provider.business_name}
                      </h3>
                      
                      <div className="flex items-center text-gray-500 text-sm mb-4">
                        <MapPin className="h-3 w-3 mr-1" />
                        {provider.profiles?.full_name ? provider.profiles.full_name : "Prestador Independente"}
                      </div>

                      <div className="flex flex-wrap gap-2 mt-3">
                        {provider.badges && provider.badges.includes("top_rated") && (
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-[10px] hover:bg-yellow-200">
                            🏆 Top Rated
                          </Badge>
                        )}
                        {provider.badges && provider.badges.includes("pro") && (
                          <Badge variant="secondary" className="bg-purple-100 text-purple-800 text-[10px] hover:bg-purple-200">
                            ⚡ Pro
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}