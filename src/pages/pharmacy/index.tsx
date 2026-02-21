import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { pharmacyService } from "@/services/pharmacyService";
import { 
  Search, 
  ShoppingCart, 
  FileText, 
  Pill, 
  Droplets,
  Stethoscope,
  Heart,
  Baby,
  Sparkles,
  AlertCircle,
  Plus,
  Minus
} from "lucide-react";
import { motion } from "framer-motion";

type Medication = {
  id: string;
  name: string;
  active_ingredient: string | null;
  manufacturer: string | null;
  category: string;
  price: number;
  stock_quantity: number;
  description: string | null;
  requires_prescription: boolean;
  image_url: string | null;
  is_available: boolean;
};

const CATEGORIES = [
  { id: "all", name: "Todos", icon: Pill },
  { id: "OTC", name: "Venda Livre", icon: Heart },
  { id: "Simple", name: "Receita Simples", icon: FileText },
  { id: "Controlled", name: "Controlados", icon: AlertCircle },
  { id: "hygiene", name: "Higiene & Beleza", icon: Sparkles },
];

export default function PharmacyIndex() {
  const router = useRouter();
  const { addItem, items, cartType } = useCart();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    loadMedications();
  }, [selectedCategory]);

  const loadMedications = async () => {
    setLoading(true);
    try {
      let results: Medication[] = [];
      
      if (selectedCategory === "all") {
        results = await pharmacyService.searchMedications("", undefined);
      } else if (selectedCategory === "hygiene") {
        results = await pharmacyService.searchPharmacyProducts("", true);
      } else {
        results = await pharmacyService.getMedicationsByCategory(selectedCategory);
      }

      setMedications(results);
    } catch (error) {
      console.error("Error loading medications:", error);
      toast({
        title: "Erro ao carregar",
        description: "Não foi possível carregar os medicamentos.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadMedications();
      return;
    }

    setLoading(true);
    try {
      const results = await pharmacyService.searchMedications(
        searchQuery,
        selectedCategory !== "all" ? selectedCategory : undefined
      );
      setMedications(results);
    } catch (error) {
      console.error("Error searching:", error);
      toast({
        title: "Erro na busca",
        description: "Não foi possível realizar a busca.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (medication: Medication) => {
    if (cartType === "food") {
      toast({
        title: "Carrinho Misto",
        description: "Você tem itens de comida no carrinho. Finalize esse pedido antes de comprar medicamentos.",
        variant: "destructive"
      });
      return;
    }

    const quantity = quantities[medication.id] || 1;

    addItem({
      type: "pharmacy",
      id: medication.id,
      name: medication.name,
      price: medication.price,
      quantity,
      image_url: medication.image_url || undefined,
      requiresPrescription: medication.requires_prescription,
      activeIngredient: medication.active_ingredient || undefined,
      pharmacyId: "pharmacy-main", // ID fixo por enquanto (marketplace futuro)
      pharmacyName: "Farmácia Central"
    });

    toast({
      title: "Adicionado ao carrinho",
      description: `${medication.name} (${quantity}x) adicionado com sucesso.`
    });

    // Reset quantity
    setQuantities({ ...quantities, [medication.id]: 1 });
  };

  const updateQuantity = (medicationId: string, delta: number) => {
    const current = quantities[medicationId] || 1;
    const newValue = Math.max(1, Math.min(99, current + delta));
    setQuantities({ ...quantities, [medicationId]: newValue });
  };

  const getCategoryBadge = (category: string) => {
    const colors = {
      OTC: "bg-green-100 text-green-700",
      Simple: "bg-blue-100 text-blue-700",
      Retention: "bg-yellow-100 text-yellow-700",
      Controlled: "bg-red-100 text-red-700",
      Special: "bg-purple-100 text-purple-700"
    };
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-700";
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      OTC: "Venda Livre",
      Simple: "Receita Simples",
      Retention: "Com Retenção",
      Controlled: "Controlado",
      Special: "Receita Especial"
    };
    return labels[category as keyof typeof labels] || category;
  };

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const needsPrescription = medications.some(m => m.requires_prescription);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
            Farmácia Online
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Medicamentos com receita digital, produtos de higiene e beleza entregues na sua casa
          </p>
        </div>

        {/* Action Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 flex gap-2">
            <Input
              placeholder="Buscar medicamentos, genéricos, princípio ativo..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </Button>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push("/pharmacy/prescription-upload")}
              className="border-green-200 hover:bg-green-50"
            >
              <FileText className="h-4 w-4 mr-2" />
              Enviar Receita
            </Button>

            <Button
              onClick={() => router.push("/pharmacy/cart")}
              className="bg-green-600 hover:bg-green-700 relative"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Carrinho
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
          <TabsList className="w-full justify-start overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <TabsTrigger key={cat.id} value={cat.id} className="flex items-center gap-2">
                <cat.icon className="h-4 w-4" />
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Info Banner */}
        {needsPrescription && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3"
          >
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-900">Medicamentos com Receita</h3>
              <p className="text-sm text-blue-700">
                Alguns medicamentos exigem receita médica. Você pode enviá-la durante o checkout ou fazer upload antecipadamente.
              </p>
            </div>
          </motion.div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="h-48 bg-gray-200 rounded-lg mb-4" />
                  <div className="h-4 bg-gray-200 rounded mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : medications.length === 0 ? (
          <div className="text-center py-20">
            <Pill className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Nenhum medicamento encontrado
            </h3>
            <p className="text-gray-500 mb-6">
              Tente buscar por outro termo ou categoria
            </p>
            <Button onClick={() => { setSearchQuery(""); loadMedications(); }}>
              Ver Todos os Produtos
            </Button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {medications.map((med, idx) => (
              <motion.div
                key={med.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="hover:shadow-lg transition-shadow h-full flex flex-col">
                  <CardContent className="p-4 flex flex-col h-full">
                    {/* Image */}
                    <div className="relative h-48 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                      {med.image_url ? (
                        <img
                          src={med.image_url}
                          alt={med.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Pill className="h-16 w-16 text-gray-300" />
                      )}
                      
                      {med.stock_quantity < 10 && (
                        <Badge variant="destructive" className="absolute top-2 right-2">
                          Estoque Baixo
                        </Badge>
                      )}
                    </div>

                    {/* Category Badge */}
                    <Badge className={`${getCategoryBadge(med.category)} mb-2 w-fit`}>
                      {getCategoryLabel(med.category)}
                    </Badge>

                    {/* Name */}
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                      {med.name}
                    </h3>

                    {/* Active Ingredient */}
                    {med.active_ingredient && (
                      <p className="text-xs text-gray-500 mb-2">
                        {med.active_ingredient}
                      </p>
                    )}

                    {/* Manufacturer */}
                    {med.manufacturer && (
                      <p className="text-xs text-gray-400 mb-3">
                        {med.manufacturer}
                      </p>
                    )}

                    {/* Description */}
                    {med.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2 flex-1">
                        {med.description}
                      </p>
                    )}

                    {/* Price */}
                    <div className="text-2xl font-bold text-green-600 mb-4">
                      R$ {med.price.toFixed(2)}
                    </div>

                    {/* Quantity Selector + Add Button */}
                    <div className="flex gap-2">
                      <div className="flex items-center border rounded-lg">
                        <button
                          onClick={() => updateQuantity(med.id, -1)}
                          className="p-2 hover:bg-gray-100 rounded-l-lg"
                          disabled={!med.is_available}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="px-3 font-medium">
                          {quantities[med.id] || 1}
                        </span>
                        <button
                          onClick={() => updateQuantity(med.id, 1)}
                          className="p-2 hover:bg-gray-100 rounded-r-lg"
                          disabled={!med.is_available}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <Button
                        onClick={() => handleAddToCart(med)}
                        disabled={!med.is_available || med.stock_quantity === 0}
                        className="flex-1 bg-green-600 hover:bg-green-700"
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Adicionar
                      </Button>
                    </div>

                    {/* Prescription Warning */}
                    {med.requires_prescription && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-orange-600 bg-orange-50 p-2 rounded">
                        <FileText className="h-3 w-3" />
                        Receita obrigatória
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}