"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { scrollBehavior } from "@/lib/motion";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const toggle = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", toggle, { passive: true });
    return () => window.removeEventListener("scroll", toggle);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
      aria-label="Back to top"
      suppressHydrationWarning
      className={`fixed bottom-8 right-8 z-50 w-11 h-11 rounded-xl border border-[rgba(255,255,255,0.08)] text-text-2 hover:text-white flex items-center justify-center transition-[opacity,transform] duration-200 ease-premium ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <ChevronUp size={18} />
    </button>
  );
}
