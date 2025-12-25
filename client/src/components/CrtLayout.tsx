import { ReactNode } from "react";
import { motion } from "framer-motion";

export function CrtLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center p-2 sm:p-6 lg:p-8">
      {/* Monitor Bezel */}
      <div className="relative w-full h-full max-w-7xl bg-[#1a1a1a] rounded-3xl p-4 sm:p-8 shadow-[inset_0_0_20px_rgba(0,0,0,1)] border-4 border-[#333]">
        
        {/* Screen Container */}
        <div className="relative w-full h-full bg-black rounded-xl overflow-hidden shadow-[inset_0_0_100px_rgba(0,0,0,0.9)] border border-green-900/30">
          
          {/* CRT Effects Layer */}
          <div className="crt-screen">
            <div className="crt-overlay" />
            <div className="scanline" />
            
            {/* Screen Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="relative z-10 w-full h-full overflow-hidden flex flex-col"
            >
              {children}
            </motion.div>
          </div>
          
        </div>

        {/* Monitor Branding */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[#444] font-sans text-xs tracking-[0.2em] font-bold uppercase hidden sm:block">
          Diff-EQ Terminal 9000
        </div>
        
        {/* Power LED */}
        <div className="absolute bottom-4 right-8 w-2 h-2 rounded-full bg-red-500 shadow-[0_0_5px_red] animate-pulse hidden sm:block" />
      </div>
    </div>
  );
}
