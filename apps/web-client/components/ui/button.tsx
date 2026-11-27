import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-gold text-obsidian font-semibold hover:bg-gold-hover hover:shadow-[0_0_20px_rgba(197,168,105,0.4)] active:scale-95",
        destructive:
          "bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20",
        outline:
          "border border-white/20 bg-transparent text-white hover:border-gold hover:text-gold hover:bg-gold/5",
        secondary:
          "bg-white/10 text-white hover:bg-white/15 backdrop-blur-sm",
        ghost: "hover:bg-white/5 text-white/80 hover:text-white",
        link: "text-gold underline-offset-4 hover:underline",
        luxury:
          "bg-gradient-to-r from-gold via-[#E5D4B2] to-gold text-obsidian font-bold shadow-lg hover:shadow-[0_0_25px_rgba(197,168,105,0.5)] active:scale-98 tracking-wide",
      },
      size: {
        default: "h-11 px-6 py-2",
        sm: "h-9 rounded-full px-4 text-xs",
        lg: "h-13 rounded-full px-8 text-base",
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

