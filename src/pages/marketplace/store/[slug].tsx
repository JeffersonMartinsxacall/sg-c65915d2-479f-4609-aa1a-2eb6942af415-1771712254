import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Store,
  Star,
  Search,
  Filter,
  Shield,
  MapPin,
  Clock,
  Phone,
  Mail,
  CheckCircle,
} from "lucide-react";
import { marketplaceService } from "@/services/marketplaceService";
import { useToast } from "@/hooks/use-toast";

export default function StorePage() {
  const router = useRouter();
  const { slug } = router.query;
  const { toast } = useToast();

  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (slug) {
      loadStoreData();
    }
  }, [slug]);

  const loadStoreData = async () => {
    try {
      setLoading(true);
      const storeData = await marketplaceService.stores.getBySlug(slug as string);
      
      if (!storeData) {
        toast({
          title: "Loja não encontrada",
          description: "A loja que você procura não existe.",
          variant: "destructive",
        });
        router.push("/marketplace");
        return;
      }
      
      setStore(storeData);

      // Carregar produtos da loja
      const productsData = await marketplaceService.products.getStoreProducts(storeData.id);
      setProducts(productsData);

      // Extrair categorias dos produtos para filtro
      const cats = Array.from(new Set(productsData.map((p: any) => p.product_categories?.name))).filter(Boolean);
      setCategories(cats);

    } catch (error) {
      console.error("Erro ao carregar loja:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados da loja",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading || !store) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <Store className="w-12 h-12 text-gray-300 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-48 mb-2" />
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEO
        title={`${store.name} - Marketplace`}
        description={store.description || `Confira os produtos de ${store.name}`}
        image={store.logo_url}
      />

      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      {/* Banner da Loja */}
      <div className="relative h-48 md:h-64 bg-gradient-to-r from-blue-600 to-purple-600 overflow-hidden">
        {store.banner_url ? (
          <img src={store.banner_url} alt="" className="w-full h-full object-cover opacity-80" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white text-6xl opacity-20">
            🏪
          </div>
        )}
        <div className="absolute inset-0 bg-black/30" />
      </div>

      <main className="container mx-auto px-4 -mt-20 relative z-10 pb-12">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar: Informações da Loja */}
          <aside className="w-full md:w-80 space-y-6">
            <Card className="overflow-hidden">
              <CardContent className="p-6 text-center">
                <div className="w-32 h-32 mx-auto mb-4 rounded-full border-4 border-white shadow-lg bg-white overflow-hidden -mt-16 relative z-10">
                  {store.logo_url ? (
                    <img src={store.logo_url} alt={store.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl bg-gray-100">
                      🏪
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-center justify-center gap-2 mb-2">
                  <h1 className="text-2xl font-bold">{store.name}</h1>
                  {store.is_verified && (
                    <Badge variant="secondary" className="gap-1 bg-blue-100 text-blue-700 hover:bg-blue-200">
                      <Shield className="w-3 h-3" />
                      Loja Verificada
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-center gap-1 mb-4">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold">{store.rating?.toFixed(1) || "5.0"}</span>
                  <span className="text-gray-500 text-sm">({store.total_reviews || 0} avaliações)</span>
                </div>

                <p className="text-gray-600 dark:text-gray-300 mb-6 text-sm">
                  {store.description || "Bem-vindo à nossa loja oficial no marketplace."}
                </p>

                <div className="flex flex-col gap-3 text-sm text-gray-600 dark:text-gray-400 text-left">
                  {store.address && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{store.address}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Membro desde {new Date(store.created_at).getFullYear()}</span>
                  </div>
                  {store.is_verified && (
                    <div className="flex items-center gap-2 text-green-600 font-medium">
                      <Shield className="w-4 h-4" />
                      <span>Loja Verificada</span>
                    </div>
                  )}
                </div>

                <Button className="w-full mt-6">Contactar Vendedor</Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold mb-4">Categorias da Loja</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat, idx) => (
                    <Badge key={idx} variant="secondary" className="cursor-pointer hover:bg-gray-200">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Conteúdo: Produtos */}
          <div className="flex-1">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
              <h2 className="text-xl font-bold">{products.length} Produtos</h2>
              
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Buscar na loja..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <Link key={product.id} href={`/marketplace/product/${product.id}`}>
                    <Card className="hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer h-full">
                      <CardContent className="p-4">
                        <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden relative">
                          {product.images && product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-4xl">
                              📦
                            </div>
                          )}
                          {product.compare_at_price > product.price && (
                            <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                              Oferta
                            </Badge>
                          )}
                        </div>

                        <h3 className="font-semibold text-sm mb-2 line-clamp-2 min-h-[2.5rem]">
                          {product.name}
                        </h3>

                        <div className="space-y-1">
                          {product.compare_at_price > product.price && (
                            <p className="text-xs text-gray-500 line-through">
                              R$ {product.compare_at_price.toFixed(2)}
                            </p>
                          )}
                          <p className="text-lg font-bold text-blue-600">
                            R$ {product.price.toFixed(2)}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">Nenhum produto encontrado.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}