"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useGameStore } from "@/store/gameStore";

export default function Template({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const appReducedMotion = useGameStore((s) => s.reducedMotion);
  const isReduced = Boolean(prefersReduced || appReducedMotion);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
