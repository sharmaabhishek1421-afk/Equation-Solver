import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const bootLines = [
  "INITIALIZING DIFF-EQ SOLVER V1.0...",
  "CHECKING MEMORY... 640K OK",
  "LOADING MATH LIBRARIES... DONE",
  "CONNECTING TO MAINFRAME... CONNECTED",
  "READY FOR INPUT."
];

export function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [lines, setLines] = useState<string[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < bootLines.length) {
      const timeout = setTimeout(() => {
        setLines((prev) => [...prev, bootLines[index]]);
        setIndex((prev) => prev + 1);
      }, Math.random() * 300 + 100); // Random delay for realism
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(onComplete, 800);
      return () => clearTimeout(timeout);
    }
  }, [index, onComplete]);

  return (
    <div className="h-full w-full flex flex-col items-start justify-start p-8 font-mono text-primary text-lg sm:text-xl">
      <AnimatePresence>
        {lines.map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-1"
          >
            {`> ${line}`}
          </motion.div>
        ))}
      </AnimatePresence>
      <motion.div
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.8, repeat: Infinity }}
        className="w-3 h-5 bg-primary mt-1"
      />
    </div>
  );
}
