import Link from "next/link";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, ShoppingBag, Home } from "lucide-react";

export default function MarketplaceSuccess() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEO title="Pedido Confirmado - Marketplace" />
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-16 flex items-center justify-center">
        <Card className="w-full max-w-md text-center p-8">
          <CardContent className="space-y-6 pt-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Pedido Confirmado!</h1>
            
            <p className="text-gray-600 dark:text-gray-300">
              Seu pedido foi realizado com sucesso e já está sendo processado pela loja.
            </p>

            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-sm text-blue-700 dark:text-blue-300">
              Você receberá atualizações sobre o status da entrega no seu e-mail e notificações do app.
            </div>

            <div className="flex flex-col gap-3 pt-4">
              <Link href="/marketplace">
                <Button className="w-full" size="lg">
                  <ShoppingBag className="w-4 h-4 mr-2" />
                  Continuar Comprando
                </Button>
              </Link>
              
              <Link href="/dashboard">
                <Button variant="outline" className="w-full" size="lg">
                  <Home className="w-4 h-4 mr-2" />
                  Voltar ao Início
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}