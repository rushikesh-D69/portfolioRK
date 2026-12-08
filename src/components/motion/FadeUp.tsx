"use client";

import { animate, useInView } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { EASE_OUT } from "@/lib/motion";

interface FadeUpProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}

/**
 * Reveals content that starts below the fold. Content already on screen at load is never
 * hidden, so server-rendered above-the-fold content does not blink during hydration.
 */
export default function FadeUp({ children, className = "", delay = 0, duration = 0.5 }: FadeUpProps) {
  const ref = useRef<HTMLDivElement>(null);
  const armed = useRef(false);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top >= window.innerHeight) {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
      armed.current = true;
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!inView || !armed.current || !el) return;
    armed.current = false;
    animate(el, { opacity: 1, transform: "translateY(0px)" }, { duration, delay, ease: EASE_OUT });
  }, [inView, duration, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
