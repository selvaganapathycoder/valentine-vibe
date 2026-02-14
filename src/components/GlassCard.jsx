import React from "react";
import { motion } from "framer-motion";

const GlassCard = ({ children, className = "" }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5 }}
      className={`glass-card p-6 md:p-8 w-full max-w-lg mx-auto ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
