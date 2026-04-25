import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-[11px] text-text-secondary font-mono font-semibold uppercase tracking-wider">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "w-full px-3 py-2.5 text-sm font-body rounded-button",
            "bg-bg-subtle border text-text-primary placeholder:text-text-muted",
            "transition-colors duration-150",
            "focus:outline-none focus:border-accent-primary",
            error ? "border-status-error" : "border-border",
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-xs text-status-error">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
