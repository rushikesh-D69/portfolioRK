"use client";

import { motion, useScroll } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      aria-hidden
      style={{ scaleX: scrollYProgress, transformOrigin: "0% 50%" }}
      className="fixed top-0 inset-x-0 h-px bg-gradient-to-r from-primary to-secondary z-[9999] pointer-events-none"
    />
  );
}
