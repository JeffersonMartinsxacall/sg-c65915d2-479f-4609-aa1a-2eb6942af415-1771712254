import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { userService } from "@/services/userService";
import { cityService } from "@/services/cityService";
import { orderService } from "@/services/orderService";
import { Users, ShoppingBag, DollarSign, Activity, Wallet, Car, Package, Pill, Wrench, Home, Heart, Clock, ChevronRight } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";
import Link from "next/link";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type City = Database["public"]["Tables"]["cities"]["Row"];

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);
  const [city, setCity] = useState<City | null>(null);
  const [stats, setStats] = useState({
    users: 0,
    orders: 0,
    revenue: 0,
    activeProviders: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setIsLoading(true);
    const profile = await userService.getCurrentProfile();
    
    if (!profile) {
      router.push("/");
      return;
    }

    if (profile.role !== "admin" && profile.role !== "city_manager") {
      router.push("/");
      return;
    }

    setUser(profile);

    // Load city data if manager
    let currentCity = null;
    if (profile.city_id) {
      currentCity = await cityService.getCityById(profile.city_id);
      setCity(currentCity);
    }

    // Mock stats for now - in real app would come from aggregation queries
    // Supabase needs specific aggregation functions or count queries
    setStats({
      users: 150,
      orders: 45,
      revenue: 12500,
      activeProviders: 12
    });

    setIsLoading(false);
  }

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO title="Dashboard - GoCity" />
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              {user?.role === "admin" ? "Visão Geral do Administrador" : `Gestão de ${city?.name || "Cidade"}`}
            </p>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg border shadow-sm">
            <span className="text-sm text-muted-foreground">Status:</span>
            <span className="ml-2 font-medium text-emerald-600">Operação Ativa</span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.users}</div>
              <p className="text-xs text-muted-foreground">+20.1% desde o último mês</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pedidos Hoje</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.orders}</div>
              <p className="text-xs text-muted-foreground">+15% comparado a ontem</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receita Mensal</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {stats.revenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">+12% meta mensal</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Prestadores Ativos</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeProviders}</div>
              <p className="text-xs text-muted-foreground">Online agora</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Access Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card 
            className="rounded-2xl border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer bg-gradient-to-br from-purple-50 to-pink-50"
            onClick={() => router.push("/payment/wallet")}
          >
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-4">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-slate-800 mb-1">Carteira</h3>
              <p className="text-sm text-slate-600">Saldo: R$ 0,00</p>
            </CardContent>
          </Card>

          <Link href="/pharmacy">
            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white hover:shadow-xl transition-all cursor-pointer h-full">
              <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full">
                <div className="bg-white/20 p-4 rounded-full mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.5 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h3a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-3Z"/>
                    <path d="M7 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>
                    <path d="M20 6h-3"/>
                    <path d="M20 18h-3"/>
                    <path d="M10.5 9h3"/>
                    <path d="M10.5 15h3"/>
                  </svg>
                </div>
                <h2 className="text-2xl font-bold mb-2">Farmácia</h2>
                <p className="text-white/90">Medicamentos com receita digital</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/real-estate">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-700">
                  <Home className="w-6 h-6" />
                  Imóveis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  Compra, venda e aluguel de imóveis. Busca avançada com filtro pet-friendly!
                </p>
                <div className="flex gap-2 flex-wrap">
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">🏠 Venda</span>
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">🔑 Aluguel</span>
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">🏖️ Diária</span>
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">🐕 Pet-Friendly</span>
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Services Card */}
          <Link href="/services">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="w-5 h-5" />
                  Serviços On-Demand
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Encontre profissionais verificados para qualquer serviço
                </p>
                <div className="mt-4 flex items-center text-sm text-blue-600">
                  Ver Categorias →
                </div>
              </CardContent>
            </Card>
          </Link>

          {/* Marketplace Card */}
          <Link href="/marketplace">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5" />
                  Marketplace
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Compre e venda produtos com segurança
                </p>
                <div className="mt-4 flex items-center text-sm text-blue-600">
                  Explorar Produtos →
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Últimos Pedidos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">Pedido #{1000 + i}</p>
                      <p className="text-sm text-muted-foreground">Food Delivery • Restaurante X</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">R$ 45,00</p>
                      <p className="text-sm text-emerald-600">Entregue</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Prestadores Top Avaliados</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-slate-200" />
                    <div>
                      <p className="font-medium">João Silva</p>
                      <p className="text-sm text-muted-foreground">Motorista • 4.9 ⭐</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}