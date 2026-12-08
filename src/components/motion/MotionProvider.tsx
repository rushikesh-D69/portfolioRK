"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Motion components drop transform animations (keep opacity) when the OS asks for reduced motion. */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
