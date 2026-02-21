import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authService } from "@/services/authService";
import { useToast } from "@/hooks/use-toast";
import { Mail, Lock, User, Phone, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface AuthDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AuthDialog({ open, onClose }: AuthDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await authService.signIn(email, password);

    if (result.error) {
      toast({
        title: "Erro ao entrar",
        description: result.error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Bem-vindo de volta! 👋",
        description: "Login realizado com sucesso",
      });
      onClose();
    }

    setIsLoading(false);
  }

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("fullName") as string;
    const phone = formData.get("phone") as string;

    const result = await authService.signUp(email, password, {
      full_name: fullName,
      phone: phone,
    });

    if (result.error) {
      toast({
        title: "Erro ao criar conta",
        description: result.error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Conta criada com sucesso! 🎉",
        description: "Verifique seu email para confirmar sua conta",
      });
      onClose();
    }

    setIsLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-3xl p-0 gap-0 overflow-hidden">
        <div className="bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-8 text-white text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-4"
          >
            <Sparkles className="w-10 h-10" />
          </motion.div>
          <DialogTitle className="text-3xl font-black mb-2">
            Bem-vindo ao GoCity!
          </DialogTitle>
          <p className="text-white/90 text-sm">
            Tudo o que você precisa em um só lugar
          </p>
        </div>

        <Tabs defaultValue="login" className="p-6">
          <TabsList className="grid w-full grid-cols-2 h-12 rounded-2xl bg-slate-100 p-1">
            <TabsTrigger value="login" className="rounded-xl font-bold">
              Entrar
            </TabsTrigger>
            <TabsTrigger value="signup" className="rounded-xl font-bold">
              Criar Conta
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-sm font-bold text-slate-700">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    className="pl-12 h-12 rounded-2xl border-2"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-sm font-bold text-slate-700">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className="pl-12 h-12 rounded-2xl border-2"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold text-base shadow-lg"
              >
                {isLoading ? "Entrando..." : "Entrar"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignup} className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="signup-name" className="text-sm font-bold text-slate-700">
                  Nome Completo
                </Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="signup-name"
                    name="fullName"
                    type="text"
                    placeholder="Seu nome"
                    required
                    className="pl-12 h-12 rounded-2xl border-2"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-phone" className="text-sm font-bold text-slate-700">
                  Telefone
                </Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="signup-phone"
                    name="phone"
                    type="tel"
                    placeholder="(00) 00000-0000"
                    className="pl-12 h-12 rounded-2xl border-2"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email" className="text-sm font-bold text-slate-700">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    className="pl-12 h-12 rounded-2xl border-2"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password" className="text-sm font-bold text-slate-700">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className="pl-12 h-12 rounded-2xl border-2"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 font-bold text-base shadow-lg"
              >
                {isLoading ? "Criando conta..." : "Criar Conta"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}