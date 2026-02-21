import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Search, MapPin, Star, Shield, Award, ChevronRight, 
  Filter, SlidersHorizontal, X, Check 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { 
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { serviceCategories, serviceProviders } from "@/services/onDemandService";
import { useToast } from "@/hooks/use-toast";

export default function CategoryPage() {
  const router = useRouter();
  const { slug } = router.query;
  const { toast } = useToast();

  const [category, setCategory] = useState<any>(null);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [minRating, setMinRating] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [badges, setBadges] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("rating"); // rating, price, reviews

  useEffect(() => {
    if (slug && typeof slug === "string") {
      loadData(slug);
    }
  }, [slug]);

  useEffect(() => {
    if (category) {
      loadProviders();
    }
  }, [category, selectedSubcategory, minRating, verifiedOnly, badges, sortBy]);

  const loadData = async (categorySlug: string) => {
    try {
      setLoading(true);
      
      // Carregar categoria
      const cat = await serviceCategories.getCategoryBySlug(categorySlug);
      if (!cat) {
        toast({
          variant: "destructive",
          title: "Categoria não encontrada",
          description: "A categoria solicitada não existe."
        });
        router.push("/services");
        return;
      }

      setCategory(cat);

      // Carregar subcategorias
      const subs = await serviceCategories.getSubcategories(cat.id);
      setSubcategories(subs);
    } catch (error) {
      console.error("Error loading category:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar categoria",
        description: "Não foi possível carregar os dados da categoria."
      });
    } finally {
      setLoading(false);
    }
  };

  const loadProviders = async () => {
    if (!category) return;

    try {
      setLoading(true);

      const filters: any = {
        limit: 50,
        minRating: minRating > 0 ? minRating : undefined,
        isVerified: verifiedOnly ? true : undefined
      };

      if (selectedSubcategory) {
        filters.subcategoryId = selectedSubcategory;
      } else {
        // Se não tem subcategoria selecionada, buscar pela categoria principal
        // Assumindo que temos uma forma de filtrar pela categoria pai
        // Vou adicionar isso ao filtro como string
        filters.categorySlug = category.slug;
      }

      const results = await serviceProviders.searchProviders(filters);
      
      // Filtrar por badges se selecionados
      let filtered = results;
      if (badges.length > 0) {
        filtered = results.filter(p => 
          p.badges && badges.some(b => p.badges.includes(b))
        );
      }

      // Ordenar
      if (sortBy === "price") {
        filtered.sort((a, b) => (a.base_price || 0) - (b.base_price || 0));
      } else if (sortBy === "reviews") {
        filtered.sort((a, b) => b.total_reviews - a.total_reviews);
      } else {
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }

      setProviders(filtered);
    } catch (error) {
      console.error("Error loading providers:", error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar profissionais",
        description: "Não foi possível carregar a lista de profissionais."
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleBadge = (badge: string) => {
    setBadges(prev => 
      prev.includes(badge) 
        ? prev.filter(b => b !== badge)
        : [...prev, badge]
    );
  };

  const clearFilters = () => {
    setSelectedSubcategory(null);
    setPriceRange([0, 1000]);
    setMinRating(0);
    setVerifiedOnly(false);
    setBadges([]);
    setSortBy("rating");
  };

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Subcategorias */}
      {subcategories.length > 0 && (
        <div>
          <h3 className="font-semibold mb-3">Subcategorias</h3>
          <div className="space-y-2">
            <Button
              variant={selectedSubcategory === null ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setSelectedSubcategory(null)}
            >
              Todas
            </Button>
            {subcategories.map(sub => (
              <Button
                key={sub.id}
                variant={selectedSubcategory === sub.id ? "default" : "outline"}
                className="w-full justify-start"
                onClick={() => setSelectedSubcategory(sub.id)}
              >
                {sub.icon} {sub.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Avaliação Mínima */}
      <div>
        <h3 className="font-semibold mb-3">Avaliação Mínima</h3>
        <div className="space-y-2">
          {[5, 4.5, 4, 3.5, 0].map(rating => (
            <Button
              key={rating}
              variant={minRating === rating ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setMinRating(rating)}
            >
              {rating > 0 ? (
                <>
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-2" />
                  {rating}+ estrelas
                </>
              ) : (
                "Todas as avaliações"
              )}
            </Button>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div>
        <h3 className="font-semibold mb-3">Badges</h3>
        <div className="space-y-2">
          {[
            { id: "verified", label: "Verificado", icon: "✓" },
            { id: "top_rated", label: "Top Rated", icon: "🏆" },
            { id: "pro", label: "Pro", icon: "⚡" },
            { id: "elite", label: "Elite", icon: "👑" }
          ].map(badge => (
            <div key={badge.id} className="flex items-center space-x-2">
              <Checkbox
                id={badge.id}
                checked={badges.includes(badge.id)}
                onCheckedChange={() => toggleBadge(badge.id)}
              />
              <label
                htmlFor={badge.id}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                {badge.icon} {badge.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Verificado */}
      <div className="flex items-center space-x-2">
        <Checkbox
          id="verified"
          checked={verifiedOnly}
          onCheckedChange={(checked) => setVerifiedOnly(checked as boolean)}
        />
        <label
          htmlFor="verified"
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
        >
          <Shield className="h-4 w-4 inline mr-1" />
          Apenas Verificados
        </label>
      </div>

      {/* Limpar Filtros */}
      <Button
        variant="outline"
        className="w-full"
        onClick={clearFilters}
      >
        <X className="h-4 w-4 mr-2" />
        Limpar Filtros
      </Button>
    </div>
  );

  if (loading && !category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!category) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header 
        onLoginClick={() => {}} 
        onCitySelect={() => {}} 
      />

      {/* Hero com informações da categoria */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <Link href="/services" className="text-blue-100 hover:text-white mb-4 inline-flex items-center">
            <ChevronRight className="h-4 w-4 rotate-180 mr-1" />
            Voltar para Serviços
          </Link>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="text-6xl">{category.icon}</div>
            <div>
              <h1 className="text-4xl font-bold mb-2">{category.name}</h1>
              <p className="text-xl text-blue-100">
                {providers.length} profissionais encontrados
              </p>
            </div>
          </div>

          {category.description && (
            <p className="text-blue-100 max-w-3xl mt-4">
              {category.description}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Sidebar de Filtros (Desktop) */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Filtros</h2>
                <SlidersHorizontal className="h-5 w-5 text-gray-400" />
              </div>
              <FilterPanel />
            </div>
          </aside>

          {/* Conteúdo Principal */}
          <main className="flex-1">
            {/* Barra de Ordenação e Filtros Mobile */}
            <div className="flex items-center justify-between mb-6 gap-4">
              <div className="flex-1">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="rating">Melhor Avaliação</option>
                  <option value="reviews">Mais Avaliados</option>
                  <option value="price">Menor Preço</option>
                </select>
              </div>

              {/* Botão de Filtros Mobile */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <Filter className="h-4 w-4 mr-2" />
                    Filtros
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filtros</SheetTitle>
                    <SheetDescription>
                      Refine sua busca por profissionais
                    </SheetDescription>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterPanel />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Lista de Profissionais */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Carregando profissionais...</p>
              </div>
            ) : providers.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg mb-4">
                  Nenhum profissional encontrado com os filtros selecionados.
                </p>
                <Button onClick={clearFilters}>
                  Limpar Filtros
                </Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {providers.map((provider, index) => (
                  <Link href={`/services/p/${provider.id}`} key={provider.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="hover:shadow-xl transition-shadow cursor-pointer border-gray-100 h-full">
                        <div className="relative h-48 bg-gray-100 rounded-t-xl overflow-hidden">
                          {provider.profile_photo_url ? (
                            <img 
                              src={provider.profile_photo_url} 
                              alt={provider.business_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-indigo-100 text-gray-400">
                              <span className="text-6xl">{category.icon}</span>
                            </div>
                          )}
                          
                          {provider.is_verified && (
                            <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-md">
                              <Shield className="h-3 w-3" /> Verificado
                            </div>
                          )}
                        </div>

                        <CardContent className="p-5">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">
                                {provider.business_name}
                              </h3>
                              <div className="flex items-center text-gray-500 text-sm">
                                <MapPin className="h-3 w-3 mr-1" />
                                {provider.profiles?.full_name || "Prestador Independente"}
                              </div>
                            </div>

                            <div className="flex items-center text-yellow-500 text-sm font-bold ml-2">
                              <Star className="h-4 w-4 fill-current mr-1" />
                              {provider.rating?.toFixed(1) || "5.0"}
                              <span className="text-gray-400 font-normal ml-1">
                                ({provider.total_reviews})
                              </span>
                            </div>
                          </div>

                          {provider.description && (
                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                              {provider.description}
                            </p>
                          )}

                          {/* Preço Base */}
                          {provider.base_price && (
                            <div className="mb-3">
                              <span className="text-gray-500 text-sm">A partir de</span>
                              <div className="text-2xl font-bold text-gray-900">
                                R$ {provider.base_price.toFixed(2)}
                              </div>
                            </div>
                          )}

                          {/* Badges */}
                          <div className="flex flex-wrap gap-2">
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
                            {provider.badges && provider.badges.includes("elite") && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-[10px] hover:bg-blue-200">
                                👑 Elite
                              </Badge>
                            )}
                            {provider.completion_rate && provider.completion_rate >= 95 && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800 text-[10px] hover:bg-green-200">
                                ✓ {provider.completion_rate}% Conclusão
                              </Badge>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}