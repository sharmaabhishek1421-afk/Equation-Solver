import { useState } from "react";
import { CrtLayout } from "@/components/CrtLayout";
import { TerminalInput } from "@/components/TerminalInput";
import { RetroButton } from "@/components/RetroButton";
import { BootSequence } from "@/components/BootSequence";
import { LogOutput } from "@/components/LogOutput";
import { useSolveEquation, useHistory } from "@/hooks/use-solver";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, History as HistoryIcon, Calculator, ChevronRight } from "lucide-react";

export default function Home() {
  const [booted, setBooted] = useState(false);
  const [mInput, setMInput] = useState("");
  const [nInput, setNInput] = useState("");
  const [currentLogs, setCurrentLogs] = useState<string[]>([]);
  
  const { toast } = useToast();
  const solveMutation = useSolveEquation();
  const historyQuery = useHistory();

  const handleSolve = async () => {
    if (!mInput || !nInput) {
      toast({
        title: "INPUT ERROR",
        description: "Both M(x,y) and N(x,y) are required.",
        variant: "destructive",
      });
      return;
    }

    // Reset logs for new calculation
    setCurrentLogs(["INITIALIZING SOLVER...", `ANALYZING: M=${mInput}, N=${nInput}`]);

    try {
      const result = await solveMutation.mutateAsync({
        m: mInput,
        n: nInput
      });

      // Simulate step-by-step processing with delays
      const steps = [
        "CALCULATING PARTIAL DERIVATIVES...",
        result.isExact ? "EQUATION IS EXACT." : "EQUATION IS NOT EXACT.",
        ...(!result.isExact ? [
          "CHECKING HOMOGENEOUS...",
          result.isHomogeneous ? "EQUATION IS HOMOGENEOUS." : "HOMOGENEOUS CHECK PASSED.",
          result.integratingFactor ? `INTEGRATING FACTOR FOUND: ${result.integratingFactor}` : "SEARCHING FOR I.F...",
          "MULTIPLYING EQUATION BY I.F..."
        ] : []),
        "INTEGRATING M WITH RESPECT TO X...",
        "INTEGRATING TERMS OF N NOT CONTAINING X...",
        "COMBINING TERMS...",
        "VERIFYING SOLUTION...",
        `GENERAL SOLUTION: ${result.solution}`
      ];

      // Add steps one by one to logs
      for (let i = 0; i < steps.length; i++) {
        await new Promise(r => setTimeout(r, 600)); // Delay for dramatic effect
        setCurrentLogs(prev => [...prev, steps[i]]);
      }

    } catch (error: any) {
      setCurrentLogs(prev => [...prev, `ERROR: ${error.message}`]);
      toast({
        title: "SYSTEM ERROR",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const loadFromHistory = (m: string, n: string) => {
    setMInput(m);
    setNInput(n);
  };

  if (!booted) {
    return (
      <CrtLayout>
        <BootSequence onComplete={() => setBooted(true)} />
      </CrtLayout>
    );
  }

  return (
    <CrtLayout>
      <div className="flex flex-col h-full bg-black">
        
        {/* Header Bar */}
        <header className="flex items-center justify-between p-4 border-b border-primary/30 bg-primary/5">
          <div className="flex items-center gap-3">
            <Terminal className="w-8 h-8 text-primary animate-pulse" />
            <h1 className="text-3xl font-terminal text-primary drop-shadow-[0_0_8px_rgba(51,255,0,0.8)]">
              EXACT_SOLVER.EXE
            </h1>
          </div>
          <div className="text-xs font-mono text-primary/60 hidden sm:block">
            MEM: 64KB FREE | TERMINAL_ID: 1995-X
          </div>
        </header>

        {/* Main Interface Grid */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3 gap-0">
          
          {/* Left Panel: Inputs & Controls */}
          <div className="lg:col-span-2 p-6 flex flex-col gap-8 overflow-y-auto border-r border-primary/20 custom-scrollbar">
            
            <div className="space-y-6">
              <div className="bg-primary/5 p-4 border border-primary/20 rounded-sm">
                <h2 className="text-xl mb-4 flex items-center gap-2">
                  <Calculator className="w-5 h-5" /> INPUT MODULE
                </h2>
                <div className="space-y-6">
                  <TerminalInput 
                    label="ENTER M(x,y)" 
                    placeholder="e.g. 2*x*y + 3"
                    value={mInput}
                    onChange={(e) => setMInput(e.target.value)}
                  />
                  <TerminalInput 
                    label="ENTER N(x,y)" 
                    placeholder="e.g. x^2 + 4*y"
                    value={nInput}
                    onChange={(e) => setNInput(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <RetroButton 
                  onClick={handleSolve}
                  isLoading={solveMutation.isPending}
                  className="w-full sm:w-auto"
                >
                  EXECUTE SEQUENCE
                </RetroButton>
              </div>
            </div>

            {/* Output Screen */}
            <div className="flex-1 min-h-[300px] flex flex-col">
              <h2 className="text-xl mb-2 flex items-center gap-2">
                <ChevronRight className="w-5 h-5" /> SYSTEM LOGS
              </h2>
              <div className="flex-1 relative">
                <div className="absolute inset-0">
                  <LogOutput 
                    logs={currentLogs} 
                    isError={currentLogs.some(l => l.startsWith("ERROR"))} 
                  />
                </div>
              </div>
            </div>
            
            {/* Final Solution Display - Only show when done */}
            <AnimatePresence>
              {solveMutation.isSuccess && !solveMutation.isPending && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-4 border-2 border-primary bg-primary/10 shadow-[0_0_30px_rgba(51,255,0,0.15)] mt-4"
                >
                  <div className="text-xs uppercase tracking-widest mb-1 text-primary/70">Final Result</div>
                  <div className="text-2xl sm:text-3xl font-terminal text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]">
                    {solveMutation.data?.solution}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Right Panel: History */}
          <div className="bg-black/80 p-6 flex flex-col overflow-hidden border-t lg:border-t-0 border-primary/20">
            <h2 className="text-xl mb-4 flex items-center gap-2 border-b border-primary/30 pb-2">
              <HistoryIcon className="w-5 h-5" /> RECENT_OPS
            </h2>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
              {historyQuery.isLoading ? (
                <div className="text-primary/50 animate-pulse text-sm">LOADING DATABASE...</div>
              ) : historyQuery.data?.length === 0 ? (
                <div className="text-primary/30 italic text-sm">NO DATA FOUND</div>
              ) : (
                historyQuery.data?.map((entry) => (
                  <motion.button
                    key={entry.id}
                    onClick={() => loadFromHistory(entry.m, entry.n)}
                    whileHover={{ x: 4, backgroundColor: "rgba(51, 255, 0, 0.1)" }}
                    className="w-full text-left p-3 border border-primary/20 hover:border-primary/60 transition-colors group relative"
                  >
                    <div className="text-xs text-primary/50 mb-1 font-mono">
                      ID: {entry.id.toString().padStart(4, '0')}
                    </div>
                    <div className="font-mono text-xs sm:text-sm truncate w-full text-primary/90">
                      M: {entry.m}
                    </div>
                    <div className="font-mono text-xs sm:text-sm truncate w-full text-primary/90">
                      N: {entry.n}
                    </div>
                    {entry.isExact && (
                      <span className="absolute top-2 right-2 text-[10px] bg-primary text-black px-1 font-bold">
                        EXACT
                      </span>
                    )}
                  </motion.button>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Footer Status Bar */}
        <footer className="bg-primary/10 border-t border-primary/30 p-2 text-xs font-mono flex justify-between items-center text-primary/60">
          <span>STATUS: ONLINE</span>
          <span className="animate-pulse">_CURSOR_ACTIVE</span>
        </footer>

      </div>
    </CrtLayout>
  );
}
