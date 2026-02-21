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
  Search,
  ShoppingCart,
  Star,
  TrendingUp,
  Package,
  Truck,
  Shield,
  Tag,
  Zap,
} from "lucide-react";
import { marketplaceService } from "@/services/marketplaceService";
import { useToast } from "@/hooks/use-toast";

export default function MarketplacePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"ecommerce" | "grocery">("ecommerce");

  // Categorias
  const [ecommerceCategories, setEcommerceCategories] = useState<any[]>([]);
  const [groceryCategories, setGroceryCategories] = useState<any[]>([]);

  // Produtos em destaque
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);

  // Lojas verificadas
  const [verifiedStores, setVerifiedStores] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Buscar categorias
      const [ecommerceCats, groceryCats] = await Promise.all([
        marketplaceService.categories.getStoreCategories("ecommerce"),
        marketplaceService.categories.getStoreCategories("grocery"),
      ]);

      setEcommerceCategories(ecommerceCats);
      setGroceryCategories(groceryCats);

      // Buscar produtos em destaque
      const products = await marketplaceService.products.search({
        inStock: true,
        limit: 12,
      });
      setFeaturedProducts(products);

      // Buscar lojas verificadas
      const stores = await marketplaceService.stores.search({
        isVerified: true,
        limit: 8,
      });
      setVerifiedStores(stores);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados do marketplace",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/marketplace/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const displayCategories = activeTab === "ecommerce" ? ecommerceCategories : groceryCategories;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <SEO
        title="Marketplace - Compre de Tudo em um Só Lugar"
        description="E-commerce e Supermercado Online com entrega rápida. Produtos de lojas verificadas e confiáveis."
      />

      <Header
        onLoginClick={() => console.log("Login clicked")}
        onCitySelect={() => console.log("City clicked")}
      />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            🛍️ Marketplace Completo
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            De eletrônicos a supermercado. Tudo que você precisa em um só lugar!
          </p>

          {/* Barra de Busca */}
          <div className="max-w-2xl mx-auto flex gap-2">
            <Input
              placeholder="Buscar produtos, lojas ou categorias..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="h-12 text-lg"
            />
            <Button onClick={handleSearch} size="lg" className="h-12 px-8">
              <Search className="w-5 h-5 mr-2" />
              Buscar
            </Button>
          </div>

          {/* Estatísticas */}
          <div className="flex justify-center gap-8 mt-8 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4" />
              <span>500+ Lojas</span>
            </div>
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span>50.000+ Produtos</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4" />
              <span>Entrega Rápida</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Compra Segura</span>
            </div>
          </div>
        </div>

        {/* Tabs: E-commerce vs Supermercado */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="mb-12">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 h-12">
            <TabsTrigger value="ecommerce" className="text-base">
              🛍️ Loja Virtual
            </TabsTrigger>
            <TabsTrigger value="grocery" className="text-base">
              🥬 Supermercado
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ecommerce" className="mt-8">
            {/* Categorias E-commerce */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Tag className="w-6 h-6 text-blue-600" />
                Categorias Populares
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {ecommerceCategories.map((category) => (
                  <Link key={category.id} href={`/marketplace/category/${category.slug}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardContent className="p-6 text-center">
                        <div className="text-4xl mb-2">{category.icon || "🏪"}</div>
                        <h3 className="font-semibold text-sm">{category.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {category.product_count || 0} produtos
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="grocery" className="mt-8">
            {/* Categorias Supermercado */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Tag className="w-6 h-6 text-green-600" />
                Seções do Supermercado
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {groceryCategories.map((category) => (
                  <Link key={category.id} href={`/marketplace/category/${category.slug}`}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                      <CardContent className="p-6 text-center">
                        <div className="text-4xl mb-2">{category.icon || "🛒"}</div>
                        <h3 className="font-semibold text-sm">{category.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {category.product_count || 0} produtos
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          </TabsContent>
        </Tabs>

        {/* Produtos em Destaque */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-orange-600" />
            Produtos em Destaque
          </h2>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="aspect-square bg-gray-200 rounded-lg mb-3" />
                    <div className="h-4 bg-gray-200 rounded mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {featuredProducts.map((product) => (
                <Link key={product.id} href={`/marketplace/product/${product.id}`}>
                  <Card className="hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer h-full">
                    <CardContent className="p-4">
                      {/* Imagem do Produto */}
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
                        {product.discount_percentage && product.discount_percentage > 0 && (
                          <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                            -{product.discount_percentage}%
                          </Badge>
                        )}
                      </div>

                      {/* Info do Produto */}
                      <h3 className="font-semibold text-sm mb-2 line-clamp-2 min-h-[2.5rem]">
                        {product.name}
                      </h3>

                      {/* Avaliação */}
                      {product.rating && (
                        <div className="flex items-center gap-1 mb-2">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
                          <span className="text-xs text-gray-500">
                            ({product.review_count || 0})
                          </span>
                        </div>
                      )}

                      {/* Preço */}
                      <div className="space-y-1">
                        {product.compare_at_price && product.compare_at_price > product.price && (
                          <p className="text-xs text-gray-500 line-through">
                            R$ {product.compare_at_price.toFixed(2)}
                          </p>
                        )}
                        <p className="text-lg font-bold text-blue-600">
                          R$ {product.price.toFixed(2)}
                        </p>
                      </div>

                      {/* Loja */}
                      {product.stores && (
                        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                          <Store className="w-3 h-3" />
                          {product.stores.name}
                          {product.stores.is_verified && (
                            <Badge variant="secondary" className="text-xs px-1 py-0">
                              ✓
                            </Badge>
                          )}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Lojas Verificadas */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Shield className="w-6 h-6 text-green-600" />
            Lojas Verificadas
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {verifiedStores.map((store) => (
              <Link key={store.id} href={`/marketplace/store/${store.slug}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    {/* Logo da Loja */}
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 overflow-hidden">
                      {store.logo_url ? (
                        <img
                          src={store.logo_url}
                          alt={store.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">
                          🏪
                        </div>
                      )}
                    </div>

                    {/* Nome da Loja */}
                    <h3 className="font-bold mb-1">{store.name}</h3>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-1 justify-center mb-3">
                      {store.is_verified && (
                        <Badge variant="secondary" className="text-xs">
                          <Shield className="w-3 h-3 mr-1" />
                          Verificada
                        </Badge>
                      )}
                      {store.is_featured && (
                        <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800">
                          <Star className="w-3 h-3 mr-1" />
                          Destaque
                        </Badge>
                      )}
                    </div>

                    {/* Estatísticas */}
                    <div className="text-sm text-gray-600 space-y-1">
                      {store.rating && (
                        <div className="flex items-center justify-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{store.rating.toFixed(1)}</span>
                          <span className="text-gray-500">
                            ({store.total_reviews || 0} avaliações)
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-gray-500">
                        {store.total_products || 0} produtos
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Como Funciona */}
        <section className="mb-12 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-8 text-center">
            🚀 Como Funciona
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-bold mb-2">1. Busque</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Encontre o produto que precisa em milhares de opções
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-bold mb-2">2. Adicione ao Carrinho</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Compre de várias lojas em um único pedido
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-bold mb-2">3. Pague com Segurança</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Múltiplas formas de pagamento. Seus dados protegidos
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="font-bold mb-2">4. Receba Rápido</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Acompanhe seu pedido em tempo real até a entrega
              </p>
            </div>
          </div>
        </section>

        {/* CTA Vendedor */}
        <section className="text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-4">
            💼 Quer Vender no Marketplace?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Crie sua loja, alcance milhares de clientes e aumente suas vendas!
          </p>
          <Link href="/marketplace/seller-dashboard">
            <Button size="lg" variant="secondary" className="text-lg px-8">
              <Store className="w-5 h-5 mr-2" />
              Criar Minha Loja
            </Button>
          </Link>
        </section>
      </main>
    </div>
  );
}