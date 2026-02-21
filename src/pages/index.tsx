import { useState, useEffect } from "react";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { ServiceCard } from "@/components/ServiceCard";
import { CitySelector } from "@/components/CitySelector";
import { AuthDialog } from "@/components/AuthDialog";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Car,
  Bike,
  UtensilsCrossed,
  ShoppingBag,
  Package,
  ShoppingCart,
  Pill,
  Wrench,
  Home as HomeIcon,
  KeyRound,
  Sparkles,
  MapPin,
  Zap,
  Heart,
  TrendingUp
} from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { useRouter } from "next/router";

type City = Database["public"]["Tables"]["cities"]["Row"];

export default function Home() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [showCitySelector, setShowCitySelector] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const services = [
    {
      icon: Car,
      title: "GoCar",
      description: "Corridas confortáveis",
      color: "from-blue-400 to-blue-600",
      slug: "ride-car"
    },
    {
      icon: Bike,
      title: "GoBike",
      description: "Rápido no trânsito",
      color: "from-orange-400 to-orange-600",
      slug: "ride-bike"
    },
    {
      icon: UtensilsCrossed,
      title: "GoFood",
      description: "Delivery de comida",
      color: "from-red-400 to-rose-600",
      slug: "food"
    },
    {
      icon: ShoppingBag,
      title: "GoShop",
      description: "Compras online",
      color: "from-purple-400 to-purple-600",
      slug: "ecommerce"
    },
    {
      icon: Package,
      title: "GoSend",
      description: "Envie encomendas",
      color: "from-amber-400 to-amber-600",
      slug: "parcels"
    },
    {
      icon: ShoppingCart,
      title: "GoMart",
      description: "Supermercado",
      color: "from-green-400 to-green-600",
      slug: "grocery"
    },
    {
      icon: Pill,
      title: "GoMed",
      description: "Farmácia 24h",
      color: "from-cyan-400 to-cyan-600",
      slug: "pharmacy"
    },
    {
      icon: Wrench,
      title: "GoServices",
      description: "Profissionais",
      color: "from-indigo-400 to-indigo-600",
      slug: "services"
    },
    {
      icon: HomeIcon,
      title: "GoHome",
      description: "Comprar imóvel",
      color: "from-teal-400 to-teal-600",
      slug: "real-estate-buy"
    },
    {
      icon: KeyRound,
      title: "GoRent",
      description: "Alugar imóvel",
      color: "from-emerald-400 to-emerald-600",
      slug: "real-estate-rent"
    },
    {
      icon: Car,
      title: "GoCars",
      description: "Comprar carro",
      color: "from-slate-400 to-slate-600",
      slug: "cars-buy"
    },
    {
      icon: Car,
      title: "GoRide",
      description: "Alugar carro",
      color: "from-zinc-400 to-zinc-600",
      slug: "cars-rent"
    }
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (!mounted) return null;

  return (
    <>
      <SEO
        title="GoCity - Tudo em Um Só App"
        description="Corridas, delivery, compras, serviços e muito mais em um único aplicativo"
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <Header
          onLoginClick={() => setShowAuth(true)}
          onCitySelect={() => setShowCitySelector(true)}
        />

        <main className="container max-w-6xl pb-24 pt-6 px-4">
          {/* Location Banner */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl p-6 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-5 h-5" />
                    <span className="text-sm font-medium opacity-90">Você está em</span>
                  </div>
                  <h2 className="text-2xl font-bold">
                    {selectedCity ? selectedCity.name : "Selecione sua cidade"}
                  </h2>
                </div>
                <Button
                  onClick={() => setShowCitySelector(true)}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border-0 rounded-2xl px-6"
                >
                  Alterar
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-4 gap-3 mb-8"
          >
            <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center mb-2 mx-auto">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-center font-medium text-slate-700">Promoções</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-rose-500 rounded-xl flex items-center justify-center mb-2 mx-auto">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-center font-medium text-slate-700">Favoritos</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-xl flex items-center justify-center mb-2 mx-auto">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-center font-medium text-slate-700">Populares</p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mb-2 mx-auto">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-center font-medium text-slate-700">Novidades</p>
            </div>
          </motion.div>

          {/* Services Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-800">Nossos Serviços</h3>
            </div>

            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4"
            >
              {services.map((service, index) => (
                <motion.div
                  key={index}
                  variants={item}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    if (!selectedCity) {
                      setShowCitySelector(true);
                    } else {
                      if (service.slug === "ride-car") {
                        router.push("/ride/request");
                      } else {
                        router.push(`/services/${service.slug}`);
                      }
                    }
                  }}
                  className="cursor-pointer"
                >
                  <div className="bg-white rounded-3xl p-4 shadow-sm hover:shadow-xl transition-all duration-300">
                    <div className={`w-16 h-16 bg-gradient-to-br ${service.color} rounded-2xl flex items-center justify-center mb-3 mx-auto shadow-lg`}>
                      <service.icon className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-800 text-center mb-1">
                      {service.title}
                    </h4>
                    <p className="text-xs text-slate-500 text-center leading-tight">
                      {service.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Promotional Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 rounded-3xl p-8 text-white shadow-2xl mb-8"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="inline-block bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold mb-3">
                  🎉 OFERTA ESPECIAL
                </div>
                <h3 className="text-2xl font-black mb-2">
                  Primeira corrida com 50% OFF
                </h3>
                <p className="text-white/90 mb-4">
                  Use o cupom <span className="font-bold bg-white/20 px-2 py-1 rounded">BEMVINDO</span>
                </p>
                <Button className="bg-white text-emerald-600 hover:bg-white/90 rounded-full font-bold shadow-lg">
                  Usar Agora
                </Button>
              </div>
              <div className="hidden sm:block">
                <div className="w-32 h-32 bg-white/10 backdrop-blur-sm rounded-3xl flex items-center justify-center">
                  <Car className="w-16 h-16" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Features Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid sm:grid-cols-3 gap-6"
          >
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mb-4">
                <Sparkles className="w-7 h-7 text-blue-600" />
              </div>
              <h4 className="font-bold text-lg mb-2 text-slate-800">Tudo em Um</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                12 serviços diferentes em um único app para sua comodidade total
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-2xl flex items-center justify-center mb-4">
                <Zap className="w-7 h-7 text-emerald-600" />
              </div>
              <h4 className="font-bold text-lg mb-2 text-slate-800">Super Rápido</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Entregas em minutos com rastreamento em tempo real
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center mb-4">
                <Heart className="w-7 h-7 text-purple-600" />
              </div>
              <h4 className="font-bold text-lg mb-2 text-slate-800">Confiável</h4>
              <p className="text-slate-600 text-sm leading-relaxed">
                Avaliações verificadas e suporte 24/7 para você
              </p>
            </div>
          </motion.div>
        </main>

        <CitySelector
          open={showCitySelector}
          onClose={() => setShowCitySelector(false)}
          onCitySelect={setSelectedCity}
        />

        <AuthDialog
          open={showAuth}
          onClose={() => setShowAuth(false)}
        />
      </div>
    </>
  );
}