import { useState } from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react";
import { authService } from "@/services/authService";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  user?: any;
  currentCity?: string;
  onCityChange?: () => void;
  onLoginClick?: () => void;
  onCitySelect?: () => void;
}

export function Header({ 
  user, 
  currentCity = "São Paulo, SP", 
  onCityChange,
  onLoginClick,
  onCitySelect
}: HeaderProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    await authService.signOut();
    router.push("/");
  }

  return (
    <header className="bg-white sticky top-0 z-50 border-b border-gray-100 shadow-sm">
      <div className="container mx-auto px-4">
        {/* Top Bar */}
        <div className="flex items-center justify-between py-3">
          {/* Location */}
          <button
            onClick={onCityChange}
            className="flex items-center gap-2 hover:bg-gray-50 rounded-lg px-3 py-2 transition-all active:scale-95"
          >
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-500 font-medium">Entregar em</p>
              <p className="text-sm font-bold text-gray-900 flex items-center gap-1">
                {currentCity}
                <ChevronDown className="w-3 h-3" />
              </p>
            </div>
          </button>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button className="relative p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Bell className="w-5 h-5 text-gray-700" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 hover:bg-gray-100 rounded-full pl-2 pr-3 py-1 transition-colors">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {user.email?.[0].toUpperCase() || "U"}
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-600" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                    <User className="w-4 h-4 mr-2" />
                    Meu Perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/dashboard")}>
                    <Settings className="w-4 h-4 mr-2" />
                    Configurações
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                size="sm"
                onClick={() => router.push("/dashboard")}
                className="bg-primary hover:bg-primary-dark text-white font-semibold rounded-full px-4 py-2 shadow-md hover:shadow-lg transition-all"
              >
                Entrar
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}