"use client";

import { animate, stagger as staggerDelay, useInView } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { EASE_OUT } from "@/lib/motion";

interface StaggerChildrenProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}

/** Staggered reveal for a group that starts below the fold; on-screen groups are never hidden. */
export default function StaggerChildren({ children, className = "", stagger = 0.1, delay = 0 }: StaggerChildrenProps) {
  const ref = useRef<HTMLDivElement>(null);
  const armed = useRef(false);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top >= window.innerHeight) {
      for (const child of Array.from(el.children) as HTMLElement[]) {
        child.style.opacity = "0";
        child.style.transform = "translateY(24px)";
      }
      armed.current = true;
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!inView || !armed.current || !el) return;
    armed.current = false;
    animate(
      Array.from(el.children) as HTMLElement[],
      { opacity: 1, transform: "translateY(0px)" },
      { duration: 0.6, ease: EASE_OUT, delay: staggerDelay(stagger, { startDelay: delay }) },
    );
  }, [inView, stagger, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function StaggerItem({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
