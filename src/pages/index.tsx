import { useState } from "react";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { ServiceCard } from "@/components/ServiceCard";
import { CitySelector } from "@/components/CitySelector";
import { AuthDialog } from "@/components/AuthDialog";
import { Button } from "@/components/ui/button";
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
  Sparkles
} from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import { useRouter } from "next/router";

type City = Database["public"]["Tables"]["cities"]["Row"];

export default function Home() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [showCitySelector, setShowCitySelector] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const services = [
    {
      icon: Car,
      title: "Corridas de Carro",
      description: "Viagens rápidas e confortáveis",
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
      slug: "ride-car"
    },
    {
      icon: Bike,
      title: "Corridas de Moto",
      description: "Economia e agilidade no trânsito",
      color: "bg-gradient-to-br from-orange-500 to-orange-600",
      slug: "ride-bike"
    },
    {
      icon: UtensilsCrossed,
      title: "Food Delivery",
      description: "Seus restaurantes favoritos",
      color: "bg-gradient-to-br from-red-500 to-pink-600",
      slug: "food"
    },
    {
      icon: ShoppingBag,
      title: "E-commerce",
      description: "Compre online com entrega rápida",
      color: "bg-gradient-to-br from-purple-500 to-purple-600",
      slug: "ecommerce"
    },
    {
      icon: Package,
      title: "Envio de Encomendas",
      description: "Entregas rápidas e seguras",
      color: "bg-gradient-to-br from-amber-500 to-amber-600",
      slug: "parcels"
    },
    {
      icon: ShoppingCart,
      title: "Supermercado",
      description: "Suas compras entregues em casa",
      color: "bg-gradient-to-br from-green-500 to-green-600",
      slug: "grocery"
    },
    {
      icon: Pill,
      title: "Farmácia",
      description: "Medicamentos com receita ou não",
      color: "bg-gradient-to-br from-cyan-500 to-cyan-600",
      slug: "pharmacy"
    },
    {
      icon: Wrench,
      title: "Serviços On-demand",
      description: "Profissionais quando você precisar",
      color: "bg-gradient-to-br from-indigo-500 to-indigo-600",
      slug: "services"
    },
    {
      icon: HomeIcon,
      title: "Imóveis - Venda",
      description: "Encontre sua casa dos sonhos",
      color: "bg-gradient-to-br from-teal-500 to-teal-600",
      slug: "real-estate-buy"
    },
    {
      icon: KeyRound,
      title: "Imóveis - Aluguel",
      description: "Alugue o lugar perfeito",
      color: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      slug: "real-estate-rent"
    },
    {
      icon: Car,
      title: "Veículos - Venda",
      description: "Compre e venda carros",
      color: "bg-gradient-to-br from-slate-500 to-slate-600",
      slug: "cars-buy"
    },
    {
      icon: Car,
      title: "Veículos - Aluguel",
      description: "Alugue veículos por período",
      color: "bg-gradient-to-br from-zinc-500 to-zinc-600",
      slug: "cars-rent"
    }
  ];

  return (
    <>
      <SEO
        title="GoCity - Super App com Tudo que Você Precisa"
        description="Corridas, delivery, compras, serviços e muito mais em um único aplicativo"
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
        <Header
          onLoginClick={() => setShowAuth(true)}
          onCitySelect={() => setShowCitySelector(true)}
        />

        <main className="container py-12">
          {/* Hero Section */}
          <section className="text-center mb-16 space-y-6">
            <div className="inline-block">
              <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-100 to-teal-100 px-4 py-2 rounded-full mb-4">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-semibold text-emerald-900">Tudo em um só lugar</span>
              </div>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight">
              <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                Super App
              </span>
              <br />
              <span className="text-slate-900">para sua cidade</span>
            </h1>

            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Transporte, alimentação, compras, serviços e muito mais.
              <br />
              Tudo que você precisa em um único aplicativo.
            </p>

            {selectedCity && (
              <div className="inline-flex items-center gap-2 bg-white border-2 border-emerald-200 px-6 py-3 rounded-full shadow-sm">
                <span className="text-sm text-slate-600">Você está em</span>
                <span className="font-bold text-emerald-600">{selectedCity.name}</span>
              </div>
            )}

            {!selectedCity && (
              <Button
                size="lg"
                onClick={() => setShowCitySelector(true)}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-lg px-8 py-6 rounded-full shadow-lg hover:shadow-xl transition-all"
              >
                Selecionar Minha Cidade
              </Button>
            )}
          </section>

          {/* Services Grid */}
          <section>
            <h2 className="text-3xl font-bold text-center mb-8">
              Nossos Serviços
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {services.map((service, index) => (
                <ServiceCard
                  key={index}
                  icon={service.icon}
                  title={service.title}
                  description={service.description}
                  color={service.color}
                  onClick={() => {
                    if (!selectedCity) {
                      setShowCitySelector(true);
                    } else {
                      router.push(`/services/${service.slug}`);
                    }
                  }}
                />
              ))}
            </div>
          </section>

          {/* Features Section */}
          <section className="mt-24 grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-emerald-600" />
              </div>
              <h3 className="font-bold text-xl mb-2">Tudo em Um Só Lugar</h3>
              <p className="text-slate-600">
                Não precisa de vários apps. Um único super app para todas as suas necessidades.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Package className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-bold text-xl mb-2">Entrega Rápida</h3>
              <p className="text-slate-600">
                Serviços ágeis com rastreamento em tempo real para sua tranquilidade.
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <HomeIcon className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-bold text-xl mb-2">Disponível em Várias Cidades</h3>
              <p className="text-slate-600">
                Expandindo para mais cidades. Oportunidades de franquia disponíveis.
              </p>
            </div>
          </section>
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