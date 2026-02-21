import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { Search, Star, Clock, Bike, MapPin, TrendingUp, Award, ShoppingBag } from "lucide-react";
import { foodService } from "@/services/foodService";
import { userService } from "@/services/userService";
import { useCart } from "@/contexts/CartContext";
import type { Database } from "@/integrations/supabase/types";

type Restaurant = Database["public"]["Tables"]["restaurants"]["Row"];
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export default function FoodDelivery() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [user, setUser] = useState<Profile | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  const categories = [
    { id: "all", name: "Todos", icon: "🍽️" },
    { id: "brazilian", name: "Brasileira", icon: "🇧🇷" },
    { id: "pizza", name: "Pizza", icon: "🍕" },
    { id: "burger", name: "Burger", icon: "🍔" },
    { id: "japanese", name: "Japonesa", icon: "🍱" },
    { id: "italian", name: "Italiana", icon: "🍝" },
    { id: "healthy", name: "Saudável", icon: "🥗" },
    { id: "dessert", name: "Sobremesa", icon: "🍰" },
  ];

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterRestaurants();
  }, [searchQuery, selectedCategory, restaurants]);

  async function loadData() {
    setIsLoading(true);
    const profile = await userService.getCurrentProfile();
    setUser(profile);

    const cityId = profile?.city_id;
    const data = await foodService.getRestaurants(cityId);
    setRestaurants(data);
    setIsLoading(false);
  }

  function filterRestaurants() {
    let filtered = restaurants;

    if (selectedCategory !== "all") {
      filtered = filtered.filter((r) => r.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredRestaurants(filtered);
  }

  function handleRestaurantClick(slug: string) {
    router.push(`/food/${slug}`);
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Carregando restaurantes...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO
        title="Food Delivery - Gojek"
        description="Peça comida dos melhores restaurantes da sua cidade"
      />

      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />

        <main className="container pb-24 pt-6 px-4">
          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-black bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Food Delivery
                </h1>
                <p className="text-slate-600 mt-2">
                  {restaurants.length} restaurantes disponíveis
                </p>
              </div>

              {/* Cart Icon */}
              {totalItems > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="relative"
                >
                  <Button
                    onClick={() => router.push("/food/cart")}
                    className="h-14 rounded-2xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 px-6"
                  >
                    <ShoppingBag className="w-5 h-5 mr-2" />
                    Ver Carrinho ({totalItems})
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar restaurantes ou pratos..."
                className="h-14 pl-12 pr-4 rounded-2xl border-2 focus:border-orange-400 text-lg"
              />
            </div>
          </motion.div>

          {/* Categories */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  className={`h-12 rounded-2xl font-bold whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? "bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                      : "hover:border-orange-400"
                  }`}
                >
                  <span className="mr-2">{cat.icon}</span>
                  {cat.name}
                </Button>
              ))}
            </div>
          </motion.div>

          {/* Restaurants Grid */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredRestaurants.length === 0 ? (
              <div className="col-span-full text-center py-16">
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-xl text-slate-600">
                  Nenhum restaurante encontrado
                </p>
                <p className="text-slate-500 mt-2">
                  Tente buscar por outro termo ou categoria
                </p>
              </div>
            ) : (
              filteredRestaurants.map((restaurant) => (
                <motion.div key={restaurant.id} variants={item}>
                  <Card
                    onClick={() => handleRestaurantClick(restaurant.slug)}
                    className="rounded-3xl shadow-lg border-0 overflow-hidden cursor-pointer hover:shadow-2xl transition-all hover:scale-105"
                  >
                    {/* Restaurant Image */}
                    <div className="relative h-48 bg-gradient-to-br from-orange-200 to-red-200">
                      {restaurant.banner_url ? (
                        <img
                          src={restaurant.banner_url}
                          alt={restaurant.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-6xl">
                          🍽️
                        </div>
                      )}

                      {/* Status Badge */}
                      <div className="absolute top-4 right-4">
                        <Badge
                          className={`${
                            restaurant.is_open
                              ? "bg-emerald-500"
                              : "bg-red-500"
                          } text-white font-bold`}
                        >
                          {restaurant.is_open ? "Aberto" : "Fechado"}
                        </Badge>
                      </div>

                      {/* Delivery Info */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                        <div className="flex items-center gap-4 text-white text-sm">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {restaurant.delivery_time_min}-{restaurant.delivery_time_max} min
                          </div>
                          <div className="flex items-center gap-1">
                            <Bike className="w-4 h-4" />
                            R$ {restaurant.delivery_fee.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-6">
                      {/* Logo */}
                      {restaurant.logo_url && (
                        <div className="w-16 h-16 rounded-2xl overflow-hidden mb-4 border-4 border-white shadow-lg -mt-12 bg-white">
                          <img
                            src={restaurant.logo_url}
                            alt={restaurant.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {/* Restaurant Info */}
                      <h3 className="text-xl font-black text-slate-800 mb-2">
                        {restaurant.name}
                      </h3>

                      {restaurant.description && (
                        <p className="text-sm text-slate-600 mb-3 line-clamp-2">
                          {restaurant.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-bold text-slate-800">
                              {restaurant.rating.toFixed(1)}
                            </span>
                          </div>
                          <span className="text-sm text-slate-500">
                            ({restaurant.rating_count}+)
                          </span>
                        </div>

                        <Badge variant="outline" className="font-medium">
                          {getCategoryName(restaurant.category)}
                        </Badge>
                      </div>

                      {/* Address */}
                      <div className="flex items-center gap-2 mt-3 text-sm text-slate-500">
                        <MapPin className="w-4 h-4" />
                        <span className="line-clamp-1">{restaurant.address}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </motion.div>
        </main>
      </div>
    </>
  );
}

function getCategoryName(category: string): string {
  const map: Record<string, string> = {
    brazilian: "Brasileira",
    pizza: "Pizza",
    burger: "Burger",
    japanese: "Japonesa",
    italian: "Italiana",
    healthy: "Saudável",
    dessert: "Sobremesa",
  };
  return map[category] || category;
}