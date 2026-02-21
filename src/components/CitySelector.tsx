import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search } from "lucide-react";
import { cityService } from "@/services/cityService";
import type { Database } from "@/integrations/supabase/types";

type City = Database["public"]["Tables"]["cities"]["Row"];

interface CitySelectorProps {
  open: boolean;
  onClose: () => void;
  onCitySelect: (city: City) => void;
}

export function CitySelector({ open, onClose, onCitySelect }: CitySelectorProps) {
  const [cities, setCities] = useState<City[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadCities();
    }
  }, [open]);

  async function loadCities() {
    setIsLoading(true);
    const data = await cityService.getAllCities();
    setCities(data);
    setIsLoading(false);
  }

  const filteredCities = cities.filter(city =>
    city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    city.state.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Selecione sua cidade</DialogTitle>
          <DialogDescription>
            Escolha a cidade onde você deseja usar nossos serviços
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Search className="w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Buscar cidade..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : filteredCities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Nenhuma cidade encontrada</p>
            </div>
          ) : (
            filteredCities.map(city => (
              <Button
                key={city.id}
                variant="outline"
                className="w-full justify-start gap-3 h-auto py-4 hover:bg-accent"
                onClick={() => {
                  onCitySelect(city);
                  onClose();
                }}
              >
                <MapPin className="w-5 h-5 text-emerald-600" />
                <div className="text-left">
                  <div className="font-semibold">{city.name}</div>
                  <div className="text-sm text-muted-foreground">{city.state}</div>
                </div>
              </Button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}