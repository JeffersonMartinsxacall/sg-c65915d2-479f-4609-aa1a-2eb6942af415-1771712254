import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Promo {
  title: string;
  subtitle: string;
  color: string;
  badge: string;
  image?: string;
}

const promos: Promo[] = [
  {
    title: "Ganhe R$ 20 OFF",
    subtitle: "Na primeira compra acima de R$ 50",
    color: "from-purple-600 to-pink-600",
    badge: "NOVO"
  },
  {
    title: "Frete Grátis",
    subtitle: "Pedidos acima de R$ 30",
    color: "from-green-600 to-emerald-600",
    badge: "POPULAR"
  },
  {
    title: "Cashback 10%",
    subtitle: "Em todos os pedidos até domingo",
    color: "from-orange-600 to-red-600",
    badge: "OFERTA"
  }
];

export function PromoCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % promos.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + promos.length) % promos.length);
  };

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
          >
            <Card className={`bg-gradient-to-br ${promos[currentIndex].color} text-white border-none shadow-lg overflow-hidden relative min-h-[160px]`}>
              <div className="p-6 relative z-10">
                <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 mb-3">
                  {promos[currentIndex].badge}
                </Badge>
                <h3 className="text-2xl font-bold mb-2">{promos[currentIndex].title}</h3>
                <p className="text-sm text-white/90 mb-4">{promos[currentIndex].subtitle}</p>
                <Button 
                  size="sm" 
                  className="bg-white text-gray-900 hover:bg-white/90 font-semibold shadow-md"
                >
                  Aproveitar agora
                </Button>
              </div>
              <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              <div className="absolute -left-6 -top-6 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Dots */}
      <div className="flex items-center justify-center gap-2 mt-4">
        {promos.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentIndex ? "w-8 bg-primary" : "w-2 bg-gray-300"
            }`}
          />
        ))}
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-colors"
      >
        <ChevronLeft className="w-5 h-5 text-gray-700" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-colors"
      >
        <ChevronRight className="w-5 h-5 text-gray-700" />
      </button>
    </div>
  );
}