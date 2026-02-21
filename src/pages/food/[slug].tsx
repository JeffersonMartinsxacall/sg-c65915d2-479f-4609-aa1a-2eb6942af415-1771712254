import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { ArrowLeft, Star, Clock, Bike, MapPin, Plus, Minus, ShoppingBag, Info } from "lucide-react";
import { foodService } from "@/services/foodService";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"];
type MenuItem = Database["public"]["Tables"]["menu_items"]["Row"] & {
  menu_categories?: { id: string; name: string } | null;
};
type MenuCategory = Database["public"]["Tables"]["menu_categories"]["Row"];

export default function RestaurantMenu() {
  const router = useRouter();
  const { slug } = router.query;
  const { addItem, totalItems } = useCart();
  const { toast } = useToast();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      loadRestaurant();
    }
  }, [slug]);

  async function loadRestaurant() {
    setIsLoading(true);
    const data = await foodService.getRestaurantBySlug(slug as string);
    
    if (!data) {
      toast({
        title: "Restaurante não encontrado",
        description: "Redirecionando para listagem...",
        variant: "destructive",
      });
      router.push("/food");
      return;
    }

    setRestaurant(data);

    const [categoriesData, itemsData] = await Promise.all([
      foodService.getMenuCategories(data.id),
      foodService.getMenuItems(data.id),
    ]);

    setCategories(categoriesData);
    setMenuItems(itemsData);
    setIsLoading(false);
  }

  function handleAddToCart() {
    if (!selectedItem || !restaurant) return;

    addItem({
      type: "food",
      id: selectedItem.id,
      name: selectedItem.name,
      price: selectedItem.price,
      quantity,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      customizations: notes ? { notes } : undefined,
      image_url: selectedItem.image_url || undefined,
    });

    setSelectedItem(null);
    setQuantity(1);
    setNotes("");
  }

  const filteredItems = selectedCategory === "all"
    ? menuItems
    : menuItems.filter((item) => item.category_id === selectedCategory);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando cardápio...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return null;
  }

  return (
    <>
      <SEO
        title={`${restaurant.name} - Food Delivery`}
        description={restaurant.description || "Peça agora!"}
      />

      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />

        <main className="container pb-24 pt-6 px-4">
          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => router.push("/food")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>

          {/* Restaurant Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="rounded-3xl shadow-xl border-0 overflow-hidden mb-8">
              {/* Banner */}
              <div className="relative h-64 bg-gradient-to-br from-orange-200 to-red-200">
                {restaurant.banner_url ? (
                  <img
                    src={restaurant.banner_url}
                    alt={restaurant.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl">
                    🍽️
                  </div>
                )}
              </div>

              <CardContent className="p-8">
                <div className="flex items-start gap-6">
                  {/* Logo */}
                  {restaurant.logo_url && (
                    <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-lg -mt-20 bg-white flex-shrink-0">
                      <img
                        src={restaurant.logo_url}
                        alt={restaurant.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h1 className="text-3xl font-black text-slate-800 mb-2">
                          {restaurant.name}
                        </h1>
                        {restaurant.description && (
                          <p className="text-slate-600">{restaurant.description}</p>
                        )}
                      </div>

                      <Badge
                        className={`${
                          restaurant.is_open
                            ? "bg-emerald-500"
                            : "bg-red-500"
                        } text-white font-bold text-sm`}
                      >
                        {restaurant.is_open ? "Aberto" : "Fechado"}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <span className="font-bold text-lg">
                          {restaurant.rating.toFixed(1)}
                        </span>
                        <span className="text-slate-500">
                          ({restaurant.rating_count}+)
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock className="w-5 h-5" />
                        {restaurant.delivery_time_min}-{restaurant.delivery_time_max} min
                      </div>

                      <div className="flex items-center gap-2 text-slate-600">
                        <Bike className="w-5 h-5" />
                        R$ {restaurant.delivery_fee.toFixed(2)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4 text-sm text-slate-500">
                      <MapPin className="w-4 h-4" />
                      {restaurant.address}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Menu Categories */}
            {categories.length > 0 && (
              <div className="mb-6">
                <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
                  <Button
                    onClick={() => setSelectedCategory("all")}
                    variant={selectedCategory === "all" ? "default" : "outline"}
                    className={`rounded-2xl font-bold whitespace-nowrap ${
                      selectedCategory === "all"
                        ? "bg-gradient-to-r from-orange-600 to-red-600"
                        : "hover:border-orange-400"
                    }`}
                  >
                    Todos
                  </Button>
                  {categories.map((cat) => (
                    <Button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      variant={selectedCategory === cat.id ? "default" : "outline"}
                      className={`rounded-2xl font-bold whitespace-nowrap ${
                        selectedCategory === cat.id
                          ? "bg-gradient-to-r from-orange-600 to-red-600"
                          : "hover:border-orange-400"
                      }`}
                    >
                      {cat.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <Card
                    onClick={() => setSelectedItem(item)}
                    className="rounded-3xl shadow-lg border-0 overflow-hidden cursor-pointer hover:shadow-xl transition-all hover:scale-105"
                  >
                    {/* Item Image */}
                    {item.image_url && (
                      <div className="relative h-48 bg-slate-100">
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <CardContent className="p-6">
                      <h3 className="font-black text-lg text-slate-800 mb-2">
                        {item.name}
                      </h3>

                      {item.description && (
                        <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                          {item.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-black text-orange-600">
                          R$ {item.price.toFixed(2)}
                        </span>

                        <Button
                          size="sm"
                          className="rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Item Dialog */}
          <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
            <DialogContent className="max-w-md rounded-3xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black">
                  {selectedItem?.name}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-6">
                {selectedItem?.image_url && (
                  <div className="relative h-48 rounded-2xl overflow-hidden bg-slate-100">
                    <img
                      src={selectedItem.image_url}
                      alt={selectedItem.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {selectedItem?.description && (
                  <p className="text-slate-600">{selectedItem.description}</p>
                )}

                <div>
                  <Label className="text-sm font-bold text-slate-700 mb-2 block">
                    Observações (opcional)
                  </Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Sem cebola, bem passado..."
                    className="rounded-2xl"
                    rows={3}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Quantidade</p>
                    <div className="flex items-center gap-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 rounded-xl"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="text-2xl font-black w-12 text-center">
                        {quantity}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 rounded-xl"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-slate-600 mb-1">Total</p>
                    <p className="text-3xl font-black text-orange-600">
                      R$ {((selectedItem?.price || 0) * quantity).toFixed(2)}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={handleAddToCart}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 font-bold text-lg"
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Adicionar ao Carrinho
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Floating Cart Button */}
          {totalItems > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="fixed bottom-6 right-6 z-50"
            >
              <Button
                onClick={() => router.push("/food/cart")}
                className="h-16 px-8 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 shadow-2xl font-bold text-lg"
              >
                <ShoppingBag className="w-6 h-6 mr-3" />
                Ver Carrinho ({totalItems})
              </Button>
            </motion.div>
          )}
        </main>
      </div>
    </>
  );
}