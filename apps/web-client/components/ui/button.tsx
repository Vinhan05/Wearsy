import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#18181B] text-white font-semibold hover:bg-[#27272A] shadow-sm active:scale-[0.98]",
        destructive:
          "bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100",
        outline:
          "border border-neutral-300 bg-white text-[#111827] hover:border-[#18181B] hover:bg-[#F4F4F6]",
        secondary:
          "bg-[#F4F4F6] text-[#111827] hover:bg-[#E4E4E7]",
        ghost: "hover:bg-neutral-100 text-[#6B7280] hover:text-[#111827]",
        link: "text-[#8A6728] underline-offset-4 hover:underline",
        luxury:
          "bg-[#18181B] text-white font-semibold hover:bg-[#27272A] shadow-sm active:scale-[0.98] tracking-wide",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-full px-4 text-xs",
        lg: "h-12 rounded-full px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
