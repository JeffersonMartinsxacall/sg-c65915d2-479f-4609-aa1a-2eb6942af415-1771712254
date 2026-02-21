import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Clock, Star } from "lucide-react";

export default function ServicePage() {
  const router = useRouter();
  const { service } = router.query;
  const [title, setTitle] = useState("");

  useEffect(() => {
    if (!service) return;
    
    const serviceTitles: Record<string, string> = {
      "ride-car": "Corridas de Carro",
      "ride-bike": "Corridas de Moto",
      "food": "Delivery de Comida",
      "grocery": "Supermercado",
      "pharmacy": "Farmácia",
      "parcels": "Encomendas",
      "services": "Serviços Gerais",
      "real-estate-buy": "Comprar Imóveis",
      "real-estate-rent": "Alugar Imóveis",
      "cars-buy": "Comprar Veículos",
      "cars-rent": "Alugar Veículos"
    };

    setTitle(serviceTitles[service as string] || "Serviço");
  }, [service]);

  return (
    <div className="min-h-screen bg-slate-50">
      <SEO title={`${title} - GoCity`} />
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container py-8">
        <div className="mb-8">
          <Button variant="outline" onClick={() => router.push("/")} className="mb-4">
            ← Voltar
          </Button>
          <h1 className="text-3xl font-bold mb-4">{title}</h1>
          
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input 
              className="pl-10 h-12 text-lg" 
              placeholder={`Buscar em ${title.toLowerCase()}...`} 
            />
          </div>
        </div>

        {/* Dynamic Content based on Service Type */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Mock Items */}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
              <div className="h-48 bg-slate-200 w-full" />
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg">Item Exemplo {i}</h3>
                  <div className="flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold">
                    <Star className="w-3 h-3 fill-current" /> 4.8
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Descrição breve do serviço ou produto oferecido nesta categoria.
                </p>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" /> 20-30 min
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> 1.2 km
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}