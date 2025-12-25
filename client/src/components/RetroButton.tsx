import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface RetroButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
}

export const RetroButton = forwardRef<HTMLButtonElement, RetroButtonProps>(
  ({ className, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "relative px-6 py-3 bg-primary/10 border-2 border-primary text-primary font-bold uppercase tracking-widest hover:bg-primary hover:text-black hover:shadow-[0_0_20px_rgba(51,255,0,0.6)] active:translate-y-1 active:shadow-none disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 group font-terminal text-xl sm:text-2xl",
          className
        )}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin" />
            PROCESSING...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            {children}
            <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1 opacity-0 group-hover:opacity-100" />
          </span>
        )}
      </button>
    );
  }
);

RetroButton.displayName = "RetroButton";
