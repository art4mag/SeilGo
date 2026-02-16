import { type ReactNode } from "react";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className = "", hover = true }: GlassCardProps) {
  return (
    <motion.div
      className={`glass rounded-lg p-5 ${className}`}
      whileHover={hover ? { y: -2, transition: { duration: 0.16 } } : undefined}
    >
      {children}
    </motion.div>
  );
}
