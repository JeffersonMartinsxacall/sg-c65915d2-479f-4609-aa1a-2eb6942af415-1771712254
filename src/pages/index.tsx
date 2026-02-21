import Head from "next/head";
import { useRouter } from "next/router";
import { 
  MapPin,
  Bell,
  Search,
  Home as HomeIcon,
  ShoppingBag,
  User,
  Ticket,
  Star,
  Package,
  Receipt,
  Wallet
} from "lucide-react";
import { ServiceCard } from "@/components/ServiceCard";
import { PromoCarousel } from "@/components/PromoCarousel";
import { QuickAction } from "@/components/QuickAction";
import { FavoriteCard } from "@/components/FavoriteCard";

export default function Home() {
  const router = useRouter();

  const mainServices = [
    {
      id: "ride",
      name: "Corridas",
      icon: "🚗",
      color: "bg-gradient-to-br from-gray-900 to-gray-700",
      path: "/ride/request"
    },
    {
      id: "moto",
      name: "Mototáxi",
      icon: "🏍️",
      color: "bg-gradient-to-br from-orange-600 to-red-600",
      path: "/ride/request"
    },
    {
      id: "food",
      name: "Restaurantes",
      icon: "🍔",
      color: "bg-gradient-to-br from-red-500 to-pink-500",
      path: "/food"
    },
    {
      id: "grocery",
      name: "Mercado",
      icon: "🛒",
      color: "bg-gradient-to-br from-green-500 to-emerald-500",
      path: "/food"
    },
    {
      id: "pharmacy",
      name: "Farmácia",
      icon: "💊",
      color: "bg-gradient-to-br from-blue-500 to-cyan-500",
      path: "/pharmacy"
    },
    {
      id: "freight",
      name: "Entregas",
      icon: "📦",
      color: "bg-gradient-to-br from-indigo-600 to-purple-600",
      path: "/freight/request"
    },
    {
      id: "marketplace",
      name: "Shopping",
      icon: "🎁",
      color: "bg-gradient-to-br from-pink-500 to-rose-500",
      path: "/marketplace"
    },
    {
      id: "services",
      name: "Serviços",
      icon: "🔧",
      color: "bg-gradient-to-br from-yellow-500 to-orange-500",
      path: "/services"
    },
    {
      id: "real-estate",
      name: "Imóveis",
      icon: "🏠",
      color: "bg-gradient-to-br from-teal-500 to-cyan-600",
      path: "/real-estate"
    },
    {
      id: "vehicles",
      name: "Veículos",
      icon: "🚙",
      color: "bg-gradient-to-br from-slate-600 to-gray-700",
      path: "/vehicles"
    },
    {
      id: "drinks",
      name: "Bebidas",
      icon: "🥤",
      color: "bg-gradient-to-br from-purple-500 to-indigo-500",
      path: "/food"
    },
    {
      id: "pets",
      name: "Pet Shop",
      icon: "🐾",
      color: "bg-gradient-to-br from-amber-500 to-yellow-600",
      path: "/marketplace"
    }
  ];

  const favorites = [
    {
      name: "Pizza Hut",
      time: "25-35 min",
      rating: "4.8",
      category: "Pizzaria • Italiana",
      image: "🍕",
      path: "/food"
    },
    {
      name: "McDonald's",
      time: "15-25 min",
      rating: "4.6",
      category: "Lanches • Fast Food",
      image: "🍟",
      path: "/food"
    },
    {
      name: "Starbucks",
      time: "10-20 min",
      rating: "4.9",
      category: "Café • Bebidas",
      image: "☕",
      path: "/food"
    }
  ];

  return (
    <>
      <Head>
        <title>Gojek - Tudo em um app</title>
        <meta name="description" content="Restaurantes, mercados, farmácias, corridas e muito mais" />
      </Head>

      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header Premium */}
        <header className="bg-white sticky top-0 z-50 border-b border-gray-100 shadow-sm">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              {/* Location */}
              <button className="flex items-center gap-2 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
                <MapPin className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <p className="text-xs text-gray-500 font-medium">Localização</p>
                  <p className="text-sm font-bold text-gray-900">São Paulo, SP</p>
                </div>
              </button>

              {/* Notifications */}
              <button className="relative p-2 hover:bg-gray-50 rounded-full transition-colors">
                <Bell className="w-6 h-6 text-gray-700" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 space-y-6">
          {/* Welcome Section */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Olá! 👋
            </h1>
            <p className="text-gray-600">O que você precisa hoje?</p>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            <QuickAction 
              icon={Ticket}
              label="Cupons"
              color="text-pink-600"
              bgColor="bg-pink-50"
              delay={0}
            />
            <QuickAction 
              icon={Star}
              label="Clube"
              color="text-purple-600"
              bgColor="bg-purple-50"
              delay={0.05}
            />
            <QuickAction 
              icon={Wallet}
              label="Carteira"
              color="text-green-600"
              bgColor="bg-green-50"
              onClick={() => router.push("/payment/wallet")}
              delay={0.1}
            />
            <QuickAction 
              icon={Receipt}
              label="Pedidos"
              color="text-blue-600"
              bgColor="bg-blue-50"
              onClick={() => router.push("/dashboard")}
              delay={0.15}
            />
          </div>

          {/* Services Grid */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Todos os Serviços</h2>
            <div className="grid grid-cols-4 gap-3">
              {mainServices.map((service, index) => (
                <ServiceCard
                  key={service.id}
                  icon={service.icon}
                  name={service.name}
                  color={service.color}
                  onClick={() => router.push(service.path)}
                  delay={index * 0.05}
                />
              ))}
            </div>
          </div>

          {/* Promo Carousel */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Promoções</h2>
            <PromoCarousel />
          </div>

          {/* Favorites Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-gray-900">Seus Favoritos</h2>
              <button 
                onClick={() => router.push("/food")}
                className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
              >
                Ver todos
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {favorites.map((favorite, index) => (
                <FavoriteCard
                  key={index}
                  name={favorite.name}
                  time={favorite.time}
                  rating={favorite.rating}
                  category={favorite.category}
                  image={favorite.image}
                  onClick={() => router.push(favorite.path)}
                  delay={index * 0.1}
                />
              ))}
            </div>
          </div>

          {/* Partner CTA */}
          <div className="bg-gradient-to-br from-primary via-accent to-pink-600 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -left-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <h3 className="text-xl font-bold mb-2">Seja um parceiro</h3>
              <p className="text-sm text-white/90 mb-4">
                Ganhe dinheiro com entregas e serviços
              </p>
              <button 
                onClick={() => router.push("/provider/dashboard")}
                className="bg-white text-primary px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-white/90 transition-colors shadow-lg"
              >
                Cadastrar agora
              </button>
            </div>
          </div>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-lg">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              <button className="flex flex-col items-center gap-1 py-2 px-4 text-primary">
                <HomeIcon className="w-6 h-6" />
                <span className="text-xs font-medium">Início</span>
              </button>
              <button 
                onClick={() => router.push("/services")}
                className="flex flex-col items-center gap-1 py-2 px-4 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <Search className="w-6 h-6" />
                <span className="text-xs font-medium">Busca</span>
              </button>
              <button 
                onClick={() => router.push("/dashboard")}
                className="flex flex-col items-center gap-1 py-2 px-4 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <ShoppingBag className="w-6 h-6" />
                <span className="text-xs font-medium">Pedidos</span>
              </button>
              <button 
                onClick={() => router.push("/dashboard")}
                className="flex flex-col items-center gap-1 py-2 px-4 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <User className="w-6 h-6" />
                <span className="text-xs font-medium">Perfil</span>
              </button>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}