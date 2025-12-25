import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface TerminalInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const TerminalInput = forwardRef<HTMLInputElement, TerminalInputProps>(
  ({ className, label, ...props }, ref) => {
    return (
      <div className="flex flex-col space-y-2 font-mono group">
        <label className="text-primary/70 text-sm uppercase tracking-wider group-focus-within:text-primary group-focus-within:shadow-[0_0_8px_rgba(51,255,0,0.4)] transition-all w-fit px-1">
          {">"} {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            className={cn(
              "w-full bg-black border-2 border-primary/30 p-3 text-lg sm:text-xl text-primary font-bold placeholder:text-primary/20 focus:border-primary focus:outline-none focus:shadow-[0_0_15px_rgba(51,255,0,0.2)] transition-all",
              className
            )}
            autoComplete="off"
            {...props}
          />
          <div className="absolute right-0 bottom-0 w-4 h-4 border-b-2 border-r-2 border-primary opacity-50" />
          <div className="absolute left-0 top-0 w-4 h-4 border-t-2 border-l-2 border-primary opacity-50" />
        </div>
      </div>
    );
  }
);

TerminalInput.displayName = "TerminalInput";
