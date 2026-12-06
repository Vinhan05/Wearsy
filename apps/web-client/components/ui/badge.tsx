import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border border-[#8A6728]/25 bg-[#8A6728]/10 text-[#8A6728] shadow-xs",
        secondary:
          "border border-neutral-200 bg-[#F4F4F6] text-[#374151]",
        destructive:
          "border border-rose-200 bg-rose-50 text-rose-600",
        outline: "text-[#111827] border border-neutral-300 bg-white",
        online: "border border-emerald-600/20 bg-emerald-50 text-emerald-700",
        offline: "border border-amber-600/20 bg-amber-50 text-amber-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
