import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface LogOutputProps {
  logs: string[];
  isError?: boolean;
}

export function LogOutput({ logs, isError }: LogOutputProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  return (
    <div className="w-full h-full bg-black/40 border border-primary/20 p-4 overflow-y-auto font-mono text-sm sm:text-base shadow-inner">
      <div className="flex flex-col space-y-2">
        {logs.map((log, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={isError ? "text-red-500" : "text-primary/90"}
          >
            <span className="mr-2 opacity-50 text-xs">
              [{new Date().toLocaleTimeString('en-US', { hour12: false })}]
            </span>
            {log}
          </motion.div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}
