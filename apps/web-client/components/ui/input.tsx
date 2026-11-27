import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, hasError, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-xl border bg-black/40 px-4 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-500 transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/60 focus-visible:border-gold",
          "disabled:cursor-not-allowed disabled:opacity-50",
          hasError
            ? "border-rose-500/70 focus-visible:ring-rose-500/50 focus-visible:border-rose-500 bg-rose-950/10"
            : "border-white/10 hover:border-white/20",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
