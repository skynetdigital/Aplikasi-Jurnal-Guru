import React from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "outlined" | "ghost" | "danger" | "filled" | "tonal";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    // Base styles: Material Design 3 state layers, pill shape, active micro-interaction
    const baseStyles =
      "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:ring-offset-2 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] select-none";

    // Variants (M3 Filled, Tonal, Outlined, Ghost, Danger)
    const variants: Record<ButtonVariant, string> = {
      primary:
        "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500",
      filled:
        "bg-blue-600 text-white hover:bg-blue-700 shadow-sm hover:shadow active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500",
      secondary:
        "bg-blue-50 text-blue-800 hover:bg-blue-100 active:bg-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60",
      tonal:
        "bg-blue-50 text-blue-800 hover:bg-blue-100 active:bg-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:hover:bg-blue-900/60",
      outlined:
        "border border-slate-300 dark:border-slate-700 bg-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 active:bg-slate-200/60",
      ghost:
        "bg-transparent text-blue-600 dark:text-blue-400 hover:bg-blue-50/80 dark:hover:bg-blue-950/50 active:bg-blue-100/60",
      danger:
        "bg-rose-50 text-rose-700 hover:bg-rose-100 active:bg-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50",
    };

    // Mobile-first touch-friendly sizes (44px target for md, 48px for lg)
    const sizes: Record<ButtonSize, string> = {
      sm: "h-9 px-3.5 text-xs",
      md: "h-11 px-5 text-sm",
      lg: "h-12 px-6 text-base",
      icon: "h-11 w-11 p-0 rounded-full",
    };

    const widthStyle = fullWidth ? "w-full" : "";
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthStyle} ${className}`}
        {...props}
      >
        {isLoading && <Loader2 className="animate-spin" size={size === "sm" ? 14 : 18} />}
        {!isLoading && leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        {children}
        {!isLoading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";
