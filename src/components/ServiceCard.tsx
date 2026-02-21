import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface ServiceCardProps {
  icon: string;
  name: string;
  color: string;
  onClick: () => void;
  delay?: number;
}

export function ServiceCard({ icon, name, color, onClick, delay = 0 }: ServiceCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 300 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="group relative"
    >
      <div className="bg-white rounded-2xl p-3 shadow-sm hover:shadow-lg transition-all border border-gray-100 h-full">
        <div className={`${color} w-full aspect-square rounded-xl flex items-center justify-center text-3xl mb-2 group-hover:scale-110 transition-transform shadow-sm relative overflow-hidden`}>
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
          <span className="relative z-10">{icon}</span>
        </div>
        <p className="text-xs font-semibold text-gray-800 text-center leading-tight">
          {name}
        </p>
      </div>
    </motion.button>
  );
}