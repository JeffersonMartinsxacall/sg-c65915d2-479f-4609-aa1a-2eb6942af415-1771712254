import Head from "next/head";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Bell,
  Search,
  Home as HomeIcon,
  ShoppingBag,
  User
} from "lucide-react";

export default function Home() {
  const router = useRouter();

  console.log("Home component rendering - no auth check");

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

  return (
    <>
      <Head>
        <title>Gojek - Tudo em um app</title>
        <meta name="description" content="Restaurantes, mercados, farmácias, corridas e muito mais" />
      </Head>

      <div className="min-h-screen bg-gray-50 pb-20">
        {/* Header Simplificado */}
        <header className="bg-white sticky top-0 z-50 border-b border-gray-100">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <span className="text-sm font-semibold">São Paulo, SP</span>
              </div>
              <Bell className="w-5 h-5 text-gray-700" />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6">
          {/* Saudação */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Olá! 👋
            </h1>
            <p className="text-gray-600">O que você precisa hoje?</p>
          </div>

          {/* Grid de Serviços */}
          <div className="grid grid-cols-4 gap-3 mb-6">
            {mainServices.map((service) => (
              <button
                key={service.id}
                onClick={() => router.push(service.path)}
                className="group"
              >
                <div className="bg-white rounded-2xl p-3 shadow-sm hover:shadow-md transition-all border border-gray-100">
                  <div className={`${service.color} w-full aspect-square rounded-xl flex items-center justify-center text-3xl mb-2 group-hover:scale-110 transition-transform`}>
                    {service.icon}
                  </div>
                  <p className="text-xs font-semibold text-gray-800 text-center">
                    {service.name}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Banner Simples */}
          <div className="bg-gradient-to-r from-primary to-accent rounded-2xl p-6 text-white mb-6">
            <h3 className="text-xl font-bold mb-2">Seja um parceiro</h3>
            <p className="text-sm mb-4">Ganhe dinheiro com entregas e serviços</p>
            <Button 
              size="sm" 
              className="bg-white text-primary hover:bg-white/90"
              onClick={() => router.push("/provider/dashboard")}
            >
              Cadastrar agora
            </Button>
          </div>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              <button className="flex flex-col items-center gap-1 py-2 px-4 text-primary">
                <HomeIcon className="w-6 h-6" />
                <span className="text-xs font-medium">Início</span>
              </button>
              <button className="flex flex-col items-center gap-1 py-2 px-4 text-gray-500">
                <Search className="w-6 h-6" />
                <span className="text-xs font-medium">Busca</span>
              </button>
              <button className="flex flex-col items-center gap-1 py-2 px-4 text-gray-500">
                <ShoppingBag className="w-6 h-6" />
                <span className="text-xs font-medium">Pedidos</span>
              </button>
              <button 
                onClick={() => router.push("/dashboard")}
                className="flex flex-col items-center gap-1 py-2 px-4 text-gray-500"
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