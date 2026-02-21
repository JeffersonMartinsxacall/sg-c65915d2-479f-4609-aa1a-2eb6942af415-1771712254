import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Store,
  Star,
  ShoppingCart,
  Heart,
  Share2,
  Truck,
  Shield,
  Package,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Award,
} from "lucide-react";
import { marketplaceService } from "@/services/marketplaceService";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { toast } = useToast();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariation, setSelectedVariation] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await marketplaceService.products.getById(id as string);
      setProduct(data);

      // Buscar reviews
      const reviewsData = await marketplaceService.reviews.getProductReviews(id as string);
      setReviews(reviewsData);
    } catch (error) {
      console.error("Erro ao carregar produto:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os detalhes do produto",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    try {
      // Verificar se usuário está logado
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Faça login",
          description: "Você precisa estar logado para adicionar ao carrinho",
          variant: "destructive",
        });
        return;
      }

      await marketplaceService.cart.addItem({
        userId: user.id,
        productId: product.id,
        variationId: selectedVariation?.id,
        quantity,
        price: product.price,
      });

      toast({
        title: "✅ Adicionado ao carrinho!",
        description: `${quantity}x ${product.name}`,
      });
    } catch (error) {
      console.error("Erro ao adicionar ao carrinho:", error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar ao carrinho",
        variant: "destructive",
      });
    }
  };

  if (loading || !product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Header
          onLoginClick={() => console.log("Login")}
          onCitySelect={() => console.log("City")}
        />
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-8" />
            <div className="grid md:grid-cols-2 gap-8">
              <div className="aspect-square bg-gray-200 rounded-lg" />
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-12 bg-gray-200 rounded w-1/3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const images = product.images || [];
  const hasDiscount = product.compare_at_price && product.compare_at_price > product.price;
  const discountPercentage = hasDiscount
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEO
        title={`${product.name} - Marketplace`}
        description={product.description || `Compre ${product.name} com o melhor preço`}
        image={images[0]}
      />

      <Header
        onLoginClick={() => console.log("Login")}
        onCitySelect={() => console.log("City")}
      />

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
          <Link href="/marketplace" className="hover:text-blue-600">
            Marketplace
          </Link>
          <ChevronRight className="w-4 h-4" />
          {product.product_categories && (
            <>
              <Link
                href={`/marketplace/category/${product.product_categories.slug}`}
                className="hover:text-blue-600"
              >
                {product.product_categories.name}
              </Link>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
          <span className="text-gray-900 dark:text-white">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Galeria de Imagens */}
          <div>
            {/* Imagem Principal */}
            <div className="aspect-square bg-white dark:bg-gray-800 rounded-lg overflow-hidden mb-4 relative">
              {images.length > 0 ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl">
                  📦
                </div>
              )}

              {hasDiscount && (
                <Badge className="absolute top-4 right-4 bg-red-500 text-white text-lg px-3 py-1">
                  -{discountPercentage}%
                </Badge>
              )}
            </div>

            {/* Miniaturas */}
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImage === idx
                        ? "border-blue-600"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Informações do Produto */}
          <div>
            {/* Nome e Avaliação */}
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

            {product.rating && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-medium">{product.rating.toFixed(1)}</span>
                <span className="text-gray-500">
                  ({product.review_count || 0} avaliações)
                </span>
              </div>
            )}

            {/* Preço */}
            <div className="mb-6">
              {hasDiscount && (
                <p className="text-lg text-gray-500 line-through mb-1">
                  R$ {product.compare_at_price.toFixed(2)}
                </p>
              )}
              <p className="text-4xl font-bold text-blue-600 mb-2">
                R$ {product.price.toFixed(2)}
              </p>
              <p className="text-sm text-gray-600">
                ou <span className="font-semibold">3x de R$ {(product.price / 3).toFixed(2)}</span> sem juros
              </p>
            </div>

            <Separator className="my-6" />

            {/* Variações (se houver) */}
            {product.product_variations && product.product_variations.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Variações:</h3>
                <div className="flex flex-wrap gap-2">
                  {product.product_variations.map((variation: any) => (
                    <Button
                      key={variation.id}
                      variant={selectedVariation?.id === variation.id ? "default" : "outline"}
                      onClick={() => setSelectedVariation(variation)}
                    >
                      {variation.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantidade */}
            <div className="mb-6">
              <h3 className="font-semibold mb-3">Quantidade:</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </Button>
                <span className="text-xl font-medium w-12 text-center">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                >
                  +
                </Button>
                <span className="text-sm text-gray-600">
                  ({product.stock} disponíveis)
                </span>
              </div>
            </div>

            {/* Botões de Ação */}
            <div className="flex gap-3 mb-6">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {product.stock > 0 ? "Adicionar ao Carrinho" : "Esgotado"}
              </Button>
              <Button size="lg" variant="outline">
                <Heart className="w-5 h-5" />
              </Button>
              <Button size="lg" variant="outline">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Informações de Entrega */}
            <Card className="mb-6">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Entrega Rápida</p>
                    <p className="text-sm text-gray-600">Receba em 2-5 dias úteis</p>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium">Compra Segura</p>
                    <p className="text-sm text-gray-600">Seus dados protegidos</p>
                  </div>
                </div>
                {product.has_warranty && (
                  <>
                    <Separator />
                    <div className="flex items-center gap-3">
                      <Award className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="font-medium">Garantia</p>
                        <p className="text-sm text-gray-600">
                          {product.warranty_months} meses de garantia
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Informações da Loja */}
            {product.stores && (
              <Link href={`/marketplace/store/${product.stores.slug}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden">
                        {product.stores.logo_url ? (
                          <img
                            src={product.stores.logo_url}
                            alt={product.stores.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-2xl">
                            🏪
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold">{product.stores.name}</h3>
                          {product.stores.is_verified && (
                            <Badge variant="secondary" className="text-xs">
                              <Shield className="w-3 h-3 mr-1" />
                              Verificada
                            </Badge>
                          )}
                        </div>
                        {product.stores.rating && (
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">{product.stores.rating.toFixed(1)}</span>
                            <span className="text-gray-500">
                              ({product.stores.total_reviews || 0} avaliações)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>
        </div>

        {/* Tabs: Descrição, Especificações, Avaliações */}
        <Tabs defaultValue="description" className="mb-12">
          <TabsList className="grid w-full max-w-2xl grid-cols-3">
            <TabsTrigger value="description">Descrição</TabsTrigger>
            <TabsTrigger value="specs">Especificações</TabsTrigger>
            <TabsTrigger value="reviews">
              Avaliações ({reviews.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <Card>
              <CardContent className="p-6">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                  {product.description || "Sem descrição disponível."}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="specs" className="mt-6">
            <Card>
              <CardContent className="p-6">
                {product.specifications && Object.keys(product.specifications).length > 0 ? (
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex flex-col">
                        <dt className="font-semibold text-gray-700 dark:text-gray-300 mb-1">
                          {key}
                        </dt>
                        <dd className="text-gray-600 dark:text-gray-400">{String(value)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-gray-500">Especificações não disponíveis.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar>
                          <AvatarFallback>
                            {review.profiles?.full_name?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="font-semibold">
                                {review.profiles?.full_name || "Usuário"}
                              </p>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm text-gray-500">
                              {new Date(review.created_at).toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300">{review.comment}</p>
                          {review.is_verified_purchase && (
                            <Badge variant="secondary" className="mt-2 text-xs">
                              <Check className="w-3 h-3 mr-1" />
                              Compra Verificada
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-gray-500 mb-4">Nenhuma avaliação ainda.</p>
                  <p className="text-sm text-gray-400">
                    Seja o primeiro a avaliar este produto!
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}