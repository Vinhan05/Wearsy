import * as React from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, children, required, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn(
          "text-xs font-medium tracking-wide text-neutral-300 uppercase select-none flex items-center gap-1",
          className
        )}
        {...props}
      >
        {children}
        {required && <span className="text-gold">*</span>}
      </label>
    );
  }
);
Label.displayName = "Label";

export { Label };
