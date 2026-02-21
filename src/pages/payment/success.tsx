import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { CheckCircle2, Home, Receipt } from "lucide-react";

export default function PaymentSuccess() {
  const router = useRouter();

  return (
    <>
      <SEO
        title="Pagamento Concluído - Gojek"
        description="Seu pagamento foi processado com sucesso"
      />

      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <Card className="rounded-3xl shadow-2xl border-0 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-12 text-white text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <CheckCircle2 className="w-16 h-16 text-emerald-600" />
              </motion.div>
              <h1 className="text-3xl font-black mb-2">Pagamento Confirmado!</h1>
              <p className="text-emerald-100">Sua transação foi processada com sucesso</p>
            </div>

            <CardContent className="p-8 text-center space-y-4">
              <p className="text-slate-600">
                Você receberá um comprovante por email em instantes.
              </p>

              <div className="space-y-3 pt-4">
                <Button
                  onClick={() => router.push("/dashboard")}
                  className="w-full h-12 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 font-bold"
                >
                  <Home className="w-5 h-5 mr-2" />
                  Voltar ao Início
                </Button>

                <Button
                  onClick={() => router.push("/payment/wallet")}
                  variant="outline"
                  className="w-full h-12 rounded-2xl border-2 font-bold"
                >
                  <Receipt className="w-5 h-5 mr-2" />
                  Ver Histórico
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
}