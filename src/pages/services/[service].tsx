import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Head from "next/head";
import { ArrowLeft, Car, Package, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function ServicePage() {
  const router = useRouter();
  const { service } = router.query;
  const [serviceType, setServiceType] = useState<string>("");

  useEffect(() => {
    if (service && typeof service === "string") {
      setServiceType(service);
    }
  }, [service]);

  const serviceConfig = {
    ride: {
      title: "Corrida",
      description: "Transporte de passageiros",
      icon: Car,
      color: "from-blue-500 to-cyan-500",
      subServices: [
        {
          id: "ride-regular",
          name: "Corrida Regular",
          description: "Transporte padrão de passageiros",
          icon: "🚗",
          action: () => router.push("/ride/request")
        },
        {
          id: "ride-pet",
          name: "Transporte de Pet",
          description: "Veículo preparado para pets",
          icon: "🐾",
          action: () => router.push("/ride/request?special=pet")
        },
        {
          id: "ride-elderly",
          name: "Assistência a Idoso",
          description: "Motorista treinado, tempo extra",
          icon: "👴",
          action: () => router.push("/ride/request?special=elderly")
        },
        {
          id: "ride-child",
          name: "Transporte de Criança",
          description: "Cadeirinha e certificação",
          icon: "👶",
          action: () => router.push("/ride/request?special=child")
        },
        {
          id: "ride-wheelchair",
          name: "Acessível PCD",
          description: "Veículo adaptado com rampa",
          icon: "♿",
          action: () => router.push("/ride/request?special=wheelchair")
        },
        {
          id: "ride-vip",
          name: "Serviço VIP",
          description: "Discrição e privacidade total",
          icon: "🎭",
          action: () => router.push("/ride/request?special=vip")
        },
        {
          id: "ride-pregnant",
          name: "Gestante",
          description: "Direção suave, prioridade",
          icon: "🤰",
          action: () => router.push("/ride/request?special=pregnant")
        }
      ]
    },
    freight: {
      title: "Frete e Mudanças",
      description: "Transporte de cargas e mudanças",
      icon: Package,
      color: "from-orange-500 to-red-500",
      subServices: [
        {
          id: "freight-package",
          name: "Pacote/Encomenda",
          description: "Documentos, caixas, pequenas cargas",
          icon: "📦",
          action: () => router.push("/freight/request?type=package")
        },
        {
          id: "freight-small",
          name: "Mudança Pequena",
          description: "Até 10m³, poucos móveis",
          icon: "🪑",
          action: () => router.push("/freight/request?type=small_move")
        },
        {
          id: "freight-medium",
          name: "Mudança Média",
          description: "10-30m³, apartamento/casa pequena",
          icon: "🏠",
          action: () => router.push("/freight/request?type=medium_move")
        },
        {
          id: "freight-large",
          name: "Mudança Grande",
          description: "30m³+, casa completa",
          icon: "🏢",
          action: () => router.push("/freight/request?type=large_move")
        },
        {
          id: "freight-special",
          name: "Carga Especial",
          description: "Itens pesados, frágeis, valiosos",
          icon: "⚠️",
          action: () => router.push("/freight/request?type=special")
        }
      ]
    }
  };

  const currentService = serviceType ? serviceConfig[serviceType as keyof typeof serviceConfig] : null;

  if (!currentService) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Carregando...</p>
      </div>
    );
  }

  const ServiceIcon = currentService.icon;

  return (
    <>
      <Head>
        <title>{currentService.title} - Gojek</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.push("/")}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${currentService.color} flex items-center justify-center`}>
                  <ServiceIcon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">{currentService.title}</h1>
                  <p className="text-sm text-gray-600">{currentService.description}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <Card className="mb-8 border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50">
              <CardHeader>
                <CardTitle>Escolha o tipo de serviço</CardTitle>
                <CardDescription>
                  Selecione a opção que melhor atende sua necessidade
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentService.subServices.map((subService, index) => (
                <motion.div
                  key={subService.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className="cursor-pointer hover:shadow-xl transition-all border-2 hover:border-blue-400 h-full"
                    onClick={subService.action}
                  >
                    <CardHeader className="text-center">
                      <div className="text-6xl mb-4">{subService.icon}</div>
                      <CardTitle className="text-lg">{subService.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {subService.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        className={`w-full bg-gradient-to-r ${currentService.color} hover:opacity-90 text-white`}
                      >
                        Solicitar
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </main>
      </div>
    </>
  );
}