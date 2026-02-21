import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import { Wallet, Plus, TrendingUp, TrendingDown, Clock, ArrowLeft } from "lucide-react";
import { userService } from "@/services/userService";
import { paymentService } from "@/services/paymentService";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Transaction = Database["public"]["Tables"]["transactions"]["Row"];

export default function WalletPage() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [user, setUser] = useState<Profile | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [addAmount, setAddAmount] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const profile = await userService.getCurrentProfile();
    if (!profile) {
      router.push("/");
      return;
    }
    setUser(profile);
    loadWalletData(profile.id);
  }

  async function loadWalletData(userId: string) {
    const walletBalance = await paymentService.wallet.getBalance(userId);
    setBalance(walletBalance);

    const userTransactions = await paymentService.wallet.getTransactions(userId);
    // Mapear transações da carteira para o tipo Transaction esperado pela UI se necessário, 
    // ou ajustar o estado para aceitar WalletTransaction
    setTransactions(userTransactions as any); 
  }

  async function handleAddCredits() {
    if (!user || !addAmount) return;

    const amount = parseFloat(addAmount);
    if (amount <= 0) {
      toast({
        title: "Valor inválido",
        description: "Digite um valor maior que zero",
        variant: "destructive",
      });
      return;
    }

    router.push({
      pathname: "/payment/checkout",
      query: {
        amount: amount.toFixed(2),
        description: "Adicionar créditos à carteira",
      },
    });
  }

  const quickAmounts = [20, 50, 100, 200];

  return (
    <>
      <SEO
        title="Carteira - Gojek"
        description="Gerencie seus créditos e transações"
      />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50">
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />

        <main className="container max-w-2xl pb-24 pt-6 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button
              variant="ghost"
              onClick={() => router.push("/dashboard")}
              className="mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>

            <div className="mb-6">
              <h1 className="text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Minha Carteira
              </h1>
              <p className="text-slate-600 mt-2">Gerencie seus créditos e transações</p>
            </div>

            {/* Balance Card */}
            <Card className="rounded-3xl shadow-xl border-0 overflow-hidden mb-6">
              <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-8 text-white">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Wallet className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm opacity-90">Saldo disponível</p>
                    <p className="text-4xl font-black">R$ {balance.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              <CardContent className="p-6">
                <Tabs defaultValue="add">
                  <TabsList className="grid w-full grid-cols-2 rounded-2xl p-1 bg-slate-100">
                    <TabsTrigger value="add" className="rounded-xl font-bold">
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar
                    </TabsTrigger>
                    <TabsTrigger value="history" className="rounded-xl font-bold">
                      <Clock className="w-4 h-4 mr-2" />
                      Histórico
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="add" className="mt-6 space-y-4">
                    <div>
                      <label className="text-sm font-bold text-slate-700 mb-2 block">
                        Valor a adicionar
                      </label>
                      <Input
                        type="number"
                        value={addAmount}
                        onChange={(e) => setAddAmount(e.target.value)}
                        placeholder="R$ 0,00"
                        className="h-14 rounded-2xl text-lg"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {quickAmounts.map((amount) => (
                        <Button
                          key={amount}
                          variant="outline"
                          onClick={() => setAddAmount(amount.toString())}
                          className="h-12 rounded-xl border-2 hover:border-purple-400 hover:bg-purple-50 font-bold"
                        >
                          R$ {amount}
                        </Button>
                      ))}
                    </div>

                    <Button
                      onClick={handleAddCredits}
                      disabled={!addAmount || parseFloat(addAmount) <= 0}
                      className="w-full h-14 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 font-bold text-lg"
                    >
                      Adicionar Créditos
                    </Button>
                  </TabsContent>

                  <TabsContent value="history" className="mt-6">
                    {transactions.length === 0 ? (
                      <div className="text-center py-12">
                        <Clock className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                        <p className="text-slate-500">Nenhuma transação ainda</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {transactions.slice(0, 10).map((transaction) => (
                          <div
                            key={transaction.id}
                            className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl"
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                transaction.amount > 0 ? "bg-emerald-100" : "bg-red-100"
                              }`}>
                                {transaction.amount > 0 ? (
                                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                                ) : (
                                  <TrendingDown className="w-5 h-5 text-red-600" />
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800">
                                  {transaction.description || "Transação"}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {new Date(transaction.created_at).toLocaleDateString("pt-BR")}
                                </p>
                              </div>
                            </div>
                            <p className={`font-black text-lg ${
                              transaction.amount > 0 ? "text-emerald-600" : "text-red-600"
                            }`}>
                              {transaction.amount > 0 ? "+" : ""}R$ {Math.abs(transaction.amount).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </>
  );
}