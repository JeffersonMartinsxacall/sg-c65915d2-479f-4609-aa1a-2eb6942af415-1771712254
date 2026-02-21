import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Star, Clock } from "lucide-react";

interface FavoriteCardProps {
  name: string;
  time: string;
  rating: string;
  category: string;
  image: string;
  onClick?: () => void;
  delay?: number;
}

export function FavoriteCard({
  name,
  time,
  rating,
  category,
  image,
  onClick,
  delay = 0
}: FavoriteCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
    >
      <Card className="bg-white border border-gray-100 hover:shadow-lg transition-all cursor-pointer overflow-hidden group">
        {/* Image */}
        <div className="aspect-[4/3] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-5xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          {image}
        </div>

        {/* Content */}
        <div className="p-3">
          <div className="flex items-start justify-between mb-1">
            <h3 className="font-bold text-sm text-gray-900 line-clamp-1">{name}</h3>
            <div className="flex items-center gap-1 bg-yellow-50 px-2 py-0.5 rounded-full">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-bold text-gray-700">{rating}</span>
            </div>
          </div>

          <p className="text-xs text-gray-500 mb-2 font-medium">{category}</p>

          <div className="flex items-center gap-1 text-gray-600">
            <Clock className="w-3 h-3" />
            <span className="text-xs font-medium">{time}</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}