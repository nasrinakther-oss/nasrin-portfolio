import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[8px] text-[14px] font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-page)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--cta-red)] text-[#FFFFFF] hover:bg-[var(--cta-red-hover)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]",
        light:
          "bg-[var(--btn-contrast-bg)] text-[var(--btn-contrast-text)] hover:bg-[var(--btn-contrast-hover)]",
        secondary:
          "bg-[var(--bg-raised)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)]",
        ghost:
          "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-raised)]",
        destructive:
          "bg-[#E5484D]/15 text-[#F87171] border border-[#E5484D]/30 hover:bg-[#E5484D]/25",
      },
      size: {
        sm: "h-8 px-3 text-[13px] rounded-[6px]",
        default: "h-10 px-4",
        lg: "h-11 px-5 text-[15px]",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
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
