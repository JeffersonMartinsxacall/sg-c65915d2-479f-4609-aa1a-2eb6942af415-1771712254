import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MapPin, User, LogOut, Settings, LayoutDashboard, Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { userService } from "@/services/userService";
import type { Database } from "@/integrations/supabase/types";
import { useRouter } from "next/router";
import { motion } from "framer-motion";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface HeaderProps {
  onLoginClick: () => void;
  onCitySelect: () => void;
}

export function Header({ onLoginClick, onCitySelect }: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkUser();
    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      checkUser();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function checkUser() {
    setIsLoading(true);
    const profile = await userService.getCurrentProfile();
    setUser(profile);
    setIsLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/50"
    >
      <div className="container max-w-6xl flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <motion.h1 
            whileHover={{ scale: 1.05 }}
            className="text-2xl font-black cursor-pointer"
            onClick={() => router.push("/")}
          >
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              GoCity
            </span>
          </motion.h1>
        </div>

        <div className="flex items-center gap-3">
          {isLoading ? (
            <div className="h-10 w-10 rounded-full bg-slate-200 animate-pulse" />
          ) : user ? (
            <>
              <Button 
                variant="ghost" 
                size="icon"
                className="relative rounded-full"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:scale-105 transition-transform">
                    <Avatar className="h-10 w-10 border-2 border-white shadow-md">
                      <AvatarImage src={user.avatar_url || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold">
                        {user.full_name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-bold leading-none">{user.full_name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                      <div className="mt-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 capitalize">
                          {user.role.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {(user.role === "admin" || user.role === "city_manager") && (
                    <>
                      <DropdownMenuItem onClick={() => router.push("/dashboard")} className="rounded-xl cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        Dashboard
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                  <DropdownMenuItem className="rounded-xl cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    Meu Perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem className="rounded-xl cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Configurações
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 rounded-xl cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button 
              onClick={onLoginClick} 
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-full font-bold shadow-lg hover:shadow-xl transition-all"
            >
              Entrar
            </Button>
          )}
        </div>
      </div>
    </motion.header>
  );
}