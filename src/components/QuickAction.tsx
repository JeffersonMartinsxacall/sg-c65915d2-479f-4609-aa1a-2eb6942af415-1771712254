import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface QuickActionProps {
  icon: LucideIcon;
  label: string;
  color: string;
  bgColor: string;
  onClick?: () => void;
  delay?: number;
}

export function QuickAction({
  icon: Icon,
  label,
  color,
  bgColor,
  onClick,
  delay = 0
}: QuickActionProps) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 300 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="flex flex-col items-center gap-2 min-w-[70px] group"
    >
      <div className={`w-14 h-14 ${bgColor} rounded-2xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-all`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <span className="text-xs font-semibold text-gray-700">{label}</span>
    </motion.button>
  );
}