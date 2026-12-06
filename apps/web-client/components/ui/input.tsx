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
          "flex h-11 w-full rounded-xl border bg-[#F4F4F6] px-4 py-2.5 text-sm text-[#111827] placeholder:text-neutral-400 transition-all duration-200",
          "focus-visible:outline-none focus-visible:bg-white focus-visible:ring-1 focus-visible:ring-[#18181B]/20 focus-visible:border-[#18181B]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          hasError
            ? "border-rose-500 focus-visible:ring-rose-500/30 focus-visible:border-rose-500 bg-rose-50/40"
            : "border-neutral-200 hover:border-neutral-300",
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
