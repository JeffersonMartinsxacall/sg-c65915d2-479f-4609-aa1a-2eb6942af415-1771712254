import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Building2 } from "lucide-react";
import { cityService } from "@/services/cityService";
import type { Database } from "@/integrations/supabase/types";
import { motion, AnimatePresence } from "framer-motion";

type City = Database["public"]["Tables"]["cities"]["Row"];

interface CitySelectorProps {
  open: boolean;
  onClose: () => void;
  onCitySelect: (city: City) => void;
}

export function CitySelector({ open, onClose, onCitySelect }: CitySelectorProps) {
  const [cities, setCities] = useState<City[]>([]);
  const [filteredCities, setFilteredCities] = useState<City[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      loadCities();
    }
  }, [open]);

  useEffect(() => {
    if (search) {
      setFilteredCities(
        cities.filter(city =>
          city.name.toLowerCase().includes(search.toLowerCase()) ||
          city.state.toLowerCase().includes(search.toLowerCase())
        )
      );
    } else {
      setFilteredCities(cities);
    }
  }, [search, cities]);

  async function loadCities() {
    setIsLoading(true);
    const data = await cityService.getAllCities();
    setCities(data);
    setFilteredCities(data);
    setIsLoading(false);
  }

  function handleCitySelect(city: City) {
    onCitySelect(city);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-3xl p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <DialogTitle className="text-2xl font-black flex items-center gap-2">
            <MapPin className="w-6 h-6" />
            Escolha sua cidade
          </DialogTitle>
          <p className="text-white/90 text-sm font-normal mt-1">
            Selecione a cidade para ver os serviços disponíveis
          </p>
        </DialogHeader>

        <div className="p-6 pt-4">
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Buscar cidade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 rounded-2xl border-2 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : filteredCities.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-16 h-16 mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500 font-medium">Nenhuma cidade encontrada</p>
              </div>
            ) : (
              <AnimatePresence>
                {filteredCities.map((city, index) => (
                  <motion.div
                    key={city.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Button
                      variant="ghost"
                      onClick={() => handleCitySelect(city)}
                      className="w-full h-auto p-4 rounded-2xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all group"
                    >
                      <div className="flex items-center gap-4 w-full">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 text-left">
                          <p className="font-bold text-slate-800 text-base">{city.name}</p>
                          <p className="text-sm text-slate-500">{city.state}</p>
                        </div>
                        <MapPin className="w-5 h-5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                      </div>
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}