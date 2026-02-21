import Head from "next/head";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/authService";
import {
  MapPin,
  Bell,
  Search,
  Home as HomeIcon,
  ShoppingBag,
  Gift,
  Sparkles,
  ChevronRight,
  Percent,
  Star,
  TrendingUp,
  Clock
} from "lucide-react";
import { ServiceCard } from "@/components/ServiceCard";
import { PromoCarousel } from "@/components/PromoCarousel";
import { QuickAction } from "@/components/QuickAction";
import { FavoriteCard } from "@/components/FavoriteCard";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [currentCity, setCurrentCity] = useState("São Paulo, SP");

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
  }

  const mainServices = [
    {
      id: "food",
      name: "Restaurantes",
      icon: "🍔",
      color: "bg-gradient-to-br from-red-500 to-pink-500",
      path: "/food"
    },
    {
      id: "market",
      name: "Mercado",
      icon: "🛒",
      color: "bg-gradient-to-br from-green-500 to-emerald-500",
      path: "/services/shop"
    },
    {
      id: "pharmacy",
      name: "Farmácia",
      icon: "💊",
      color: "bg-gradient-to-br from-blue-500 to-cyan-500",
      path: "/pharmacy"
    },
    {
      id: "drinks",
      name: "Bebidas",
      icon: "🥤",
      color: "bg-gradient-to-br from-purple-500 to-indigo-500",
      path: "/services/shop"
    },
    {
      id: "ride",
      name: "Corridas",
      icon: "🚗",
      color: "bg-gradient-to-br from-gray-800 to-gray-900",
      path: "/ride/request"
    },
    {
      id: "shopping",
      name: "Shopping",
      icon: "🎁",
      color: "bg-gradient-to-br from-orange-500 to-red-500",
      path: "/marketplace"
    },
    {
      id: "services",
      name: "Serviços",
      icon: "🔧",
      color: "bg-gradient-to-br from-yellow-500 to-orange-500",
      path: "/services/on-demand"
    },
    {
      id: "freight",
      name: "Entregas",
      icon: "📦",
      color: "bg-gradient-to-br from-indigo-600 to-purple-600",
      path: "/freight/request"
    }
  ];

  const quickActions = [
    { 
      icon: Percent, 
      label: "Cupons", 
      color: "text-purple-600",
      bgColor: "bg-purple-50"
    },
    { 
      icon: Gift, 
      label: "Clube", 
      color: "text-pink-600",
      bgColor: "bg-pink-50"
    },
    { 
      icon: Star, 
      label: "Favoritos", 
      color: "text-yellow-600",
      bgColor: "bg-yellow-50"
    },
    { 
      icon: TrendingUp, 
      label: "Pedidos", 
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    }
  ];

  const favorites = [
    { name: "McDonald's", time: "15-25 min", rating: "4.8", category: "Lanches", image: "🍔" },
    { name: "Carrefour", time: "20-30 min", rating: "4.7", category: "Mercado", image: "🛒" },
    { name: "Drogasil", time: "10-20 min", rating: "4.9", category: "Farmácia", image: "💊" },
    { name: "Outback", time: "30-40 min", rating: "4.6", category: "Restaurante", image: "🥩" }
  ];

  return (
    <>
      <Head>
        <title>Gojek - Tudo em um app</title>
        <meta name="description" content="Restaurantes, mercados, farmácias, corridas e muito mais" />
      </Head>

      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header */}
        <header className="bg-white sticky top-0 z-50 border-b border-gray-100">
          <div className="container mx-auto px-4">
            {/* Top Bar */}
            <div className="flex items-center justify-between py-3">
              <button 
                onClick={() => {/* Open city selector */}}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <MapPin className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <p className="text-xs text-gray-500">Entregar em</p>
                  <p className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                    {currentCity}
                    <ChevronRight className="w-3 h-3" />
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-3">
                <button className="relative p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <Bell className="w-5 h-5 text-gray-700" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              </div>
            </div>

            {/* Search Bar */}
            <div className="pb-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar restaurantes, mercados..."
                  className="w-full pl-11 pr-4 py-3 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4">
          {/* Quick Actions */}
          <div className="py-4">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2">
              {quickActions.map((action, index) => (
                <QuickAction
                  key={action.label}
                  icon={action.icon}
                  label={action.label}
                  color={action.color}
                  bgColor={action.bgColor}
                  delay={index * 0.05}
                  onClick={() => {}}
                />
              ))}
            </div>
          </div>

          {/* Main Services Grid */}
          <div className="mb-6">
            <div className="grid grid-cols-4 gap-3">
              {mainServices.map((service, index) => (
                <ServiceCard
                  key={service.id}
                  icon={service.icon}
                  name={service.name}
                  color={service.color}
                  onClick={() => router.push(service.path)}
                  delay={index * 0.03}
                />
              ))}
            </div>
          </div>

          {/* Promo Carousel */}
          <div className="mb-6">
            <PromoCarousel />
          </div>

          {/* Favorites Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Seus favoritos</h2>
              <button className="text-sm font-semibold text-primary flex items-center gap-1 hover:opacity-80 transition-opacity">
                Ver mais
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {favorites.map((fav, index) => (
                <FavoriteCard
                  key={index}
                  name={fav.name}
                  time={fav.time}
                  rating={fav.rating}
                  category={fav.category}
                  image={fav.image}
                  delay={0.3 + index * 0.05}
                  onClick={() => router.push("/food")}
                />
              ))}
            </div>
          </div>

          {/* CTA Banner */}
          <div className="mb-6 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white overflow-hidden relative shadow-lg">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                    Novidade
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-2">Seja um parceiro</h3>
                <p className="text-sm text-white/90 mb-4">
                  Ganhe dinheiro com entregas, transporte ou vendendo seus produtos
                </p>
                <Button 
                  size="sm" 
                  className="bg-white text-purple-600 hover:bg-white/90 font-semibold"
                  onClick={() => router.push("/provider/dashboard")}
                >
                  Cadastrar agora
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
              <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute -left-8 -bottom-8 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
            </div>
          </div>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              {[
                { icon: HomeIcon, label: "Início", active: true },
                { icon: Search, label: "Busca", active: false },
                { icon: ShoppingBag, label: "Pedidos", active: false },
                { icon: user ? Bell : Gift, label: user ? "Perfil" : "Entrar", active: false }
              ].map((item, index) => (
                <button
                  key={index}
                  onClick={() => {
                    if (item.label === "Entrar") {
                      // Open auth dialog
                    } else if (item.label === "Perfil") {
                      router.push("/dashboard");
                    }
                  }}
                  className={`flex flex-col items-center gap-1 py-2 px-4 transition-all ${
                    item.active ? "text-primary" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <item.icon className={`w-6 h-6 ${item.active ? "fill-primary" : ""}`} />
                  <span className="text-xs font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}