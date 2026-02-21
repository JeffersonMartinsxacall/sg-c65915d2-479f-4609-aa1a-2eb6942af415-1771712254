import Head from "next/head";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { authService } from "@/services/authService";
import {
  Car,
  Bike,
  UtensilsCrossed,
  ShoppingCart,
  Package,
  Heart,
  Wrench,
  Home as HomeIcon,
  Truck,
  PawPrint,
  Baby,
  Accessibility,
  Crown,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Shield,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
  }

  const mainServices = [
    {
      id: "ride",
      name: "Corridas",
      description: "Carro ou Moto-Táxi",
      icon: Car,
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      badge: "Rápido",
      path: "/services/ride"
    },
    {
      id: "freight",
      name: "Frete & Mudanças",
      description: "Transporte de cargas",
      icon: Truck,
      color: "from-orange-500 to-red-500",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200",
      badge: "Novo!",
      path: "/services/freight"
    },
    {
      id: "food",
      name: "Delivery",
      description: "Restaurantes e Mercados",
      icon: UtensilsCrossed,
      color: "from-red-500 to-pink-500",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      badge: "Popular",
      path: "/food"
    },
    {
      id: "shop",
      name: "Shopping",
      description: "Compras Online",
      icon: ShoppingCart,
      color: "from-purple-500 to-indigo-500",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      badge: "Ofertas",
      path: "/services/shop"
    },
    {
      id: "pharmacy",
      name: "Farmácia",
      description: "Medicamentos 24h",
      icon: Heart,
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      badge: "24/7",
      path: "/services/pharmacy"
    },
    {
      id: "services",
      name: "Serviços",
      description: "Profissionais On-Demand",
      icon: Wrench,
      color: "from-yellow-500 to-orange-500",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      badge: "Verificado",
      path: "/services/on-demand"
    },
    {
      id: "real-estate",
      name: "Imóveis",
      description: "Compra, Venda, Aluguel",
      icon: HomeIcon,
      color: "from-teal-500 to-cyan-500",
      bgColor: "bg-teal-50",
      borderColor: "border-teal-200",
      badge: "Premium",
      path: "/services/real-estate"
    },
    {
      id: "parcels",
      name: "Encomendas",
      description: "Envio Rápido",
      icon: Package,
      color: "from-indigo-500 to-purple-500",
      bgColor: "bg-indigo-50",
      borderColor: "border-indigo-200",
      badge: "Expresso",
      path: "/services/parcels"
    }
  ];

  const specialServices = [
    {
      id: "pet",
      name: "Pet",
      description: "Transporte seguro",
      icon: PawPrint,
      color: "from-pink-400 to-rose-400"
    },
    {
      id: "baby",
      name: "Crianças",
      description: "Com cadeirinha",
      icon: Baby,
      color: "from-blue-400 to-indigo-400"
    },
    {
      id: "wheelchair",
      name: "PCD",
      description: "Veículos adaptados",
      icon: Accessibility,
      color: "from-green-400 to-emerald-400"
    },
    {
      id: "vip",
      name: "VIP",
      description: "Privacidade total",
      icon: Crown,
      color: "from-yellow-400 to-amber-400"
    }
  ];

  const stats = [
    { icon: Shield, label: "Seguro", value: "100%" },
    { icon: Zap, label: "Rápido", value: "< 5min" },
    { icon: TrendingUp, label: "Avaliação", value: "4.8★" }
  ];

  return (
    <>
      <Head>
        <title>Gojek - Seu Super App Completo</title>
        <meta name="description" content="Corridas, delivery, frete, serviços e muito mais em um único app" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />

        <main className="container mx-auto px-4 py-8">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full mb-4">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-semibold text-purple-900">
                Tudo que você precisa em um só lugar
              </span>
            </div>

            <h1 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Bem-vindo ao Gojek
            </h1>

            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Mobilidade, delivery, serviços e muito mais. Conectando você ao que importa.
            </p>

            {/* Stats */}
            <div className="flex items-center justify-center gap-8 mb-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-2"
                >
                  <stat.icon className="w-5 h-5 text-blue-600" />
                  <div className="text-left">
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="font-bold text-gray-900">{stat.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Main Services Grid */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <span className="w-1 h-8 bg-gradient-to-b from-blue-600 to-purple-600 rounded-full" />
              Serviços Principais
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {mainServices.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card
                    className={`cursor-pointer border-2 ${service.borderColor} ${service.bgColor} hover:shadow-2xl transition-all duration-300 h-full group`}
                    onClick={() => router.push(service.path)}
                  >
                    <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                        <service.icon className="w-8 h-8 text-white" />
                      </div>

                      <div className="space-y-2 flex-1">
                        <div className="flex items-center justify-center gap-2">
                          <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
                          {service.badge && (
                            <Badge variant="secondary" className="text-xs">
                              {service.badge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{service.description}</p>
                      </div>

                      <Button
                        className={`w-full bg-gradient-to-r ${service.color} hover:opacity-90 text-white font-semibold group-hover:translate-x-1 transition-transform`}
                        size="sm"
                      >
                        Acessar
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Special Needs Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12"
          >
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Atendimento Especializado</h2>
                  <p className="text-gray-600">Corridas personalizadas para suas necessidades</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {specialServices.map((service, index) => (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Card
                      className="cursor-pointer hover:shadow-xl transition-all duration-300 border-2 hover:border-purple-300 bg-white"
                      onClick={() => router.push(`/ride/request?special=${service.id}`)}
                    >
                      <CardContent className="p-6 text-center space-y-3">
                        <div className={`w-12 h-12 mx-auto rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center`}>
                          <service.icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{service.name}</h3>
                          <p className="text-xs text-gray-600">{service.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center"
          >
            <Card className="bg-gradient-to-r from-blue-600 to-purple-600 border-none text-white">
              <CardContent className="p-12">
                <h2 className="text-3xl font-black mb-4">Seja um Parceiro</h2>
                <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                  Ganhe dinheiro oferecendo serviços de transporte, delivery ou frete. Cadastre-se agora!
                </p>
                <Button
                  size="lg"
                  className="bg-white text-purple-600 hover:bg-gray-100 font-bold px-8 py-6 text-lg"
                  onClick={() => router.push("/provider/dashboard")}
                >
                  Quero ser Parceiro
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </>
  );
}