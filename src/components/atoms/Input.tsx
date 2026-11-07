import React, { forwardRef } from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    const widthClass = fullWidth ? "w-full" : "";
    const errorClass = error
      ? "border-rose-500 focus:ring-rose-500/20 dark:border-rose-500"
      : "border-slate-300 hover:border-slate-400 focus:border-blue-600 focus:ring-blue-600/20 dark:border-slate-700 dark:hover:border-slate-600 dark:focus:border-blue-400";

    const disabledClass = disabled
      ? "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800/60 dark:text-slate-500"
      : "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100";

    return (
      <div className={`flex flex-col gap-1.5 ${widthClass}`}>
        {label && (
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 px-0.5">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            disabled={disabled}
            className={`
              h-11 w-full rounded-2xl border px-3.5 text-sm transition-all duration-200 focus:outline-none focus:ring-3
              ${leftIcon ? "pl-10" : ""}
              ${rightIcon ? "pr-10" : ""}
              ${errorClass}
              ${disabledClass}
              ${className}
            `}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3.5 text-slate-400 dark:text-slate-500 pointer-events-none flex items-center justify-center">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <span className="text-xs font-medium text-rose-600 dark:text-rose-400 px-1">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
