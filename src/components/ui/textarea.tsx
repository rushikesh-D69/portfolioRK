import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      suppressHydrationWarning
      className={cn(
        "flex w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-4 py-3 text-sm text-text-1 placeholder:text-text-3 transition-[border-color,box-shadow] duration-200 outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 disabled:opacity-50 resize-none min-h-[140px]",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export { Textarea };
