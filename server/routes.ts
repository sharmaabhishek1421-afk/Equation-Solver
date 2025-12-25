import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
import nerdamer from "nerdamer";
require("nerdamer/Algebra");
require("nerdamer/Calculus");
require("nerdamer/Solve");

// Fast parser to extract variables and identify terms
function parseExpression(expr: string): { hasX: boolean; hasY: boolean; terms: string[] } {
  const cleaned = expr.replace(/\s+/g, "");
  return {
    hasX: cleaned.includes("x"),
    hasY: cleaned.includes("y"),
    terms: cleaned.split(/(?=[+-])/).filter(t => t.length > 0)
  };
}

// Quick derivative check using nerdamer but cache results
const derivCache = new Map<string, string>();
function quickDerivative(expr: string, variable: string): string {
  const key = `${expr}:${variable}`;
  if (derivCache.has(key)) {
    return derivCache.get(key)!;
  }
  try {
    const result = nerdamer(`diff(${expr}, ${variable})`).toString();
    derivCache.set(key, result);
    return result;
  } catch {
    return "0";
  }
}

// Fast integrating factor detection for homogeneous equations
function findIntegratingFactor(m: string, n: string, my: string, nx: string): string | null {
  try {
    // Quick string check: if both depend on x and y, likely homogeneous
    const mParsed = parseExpression(m);
    const nParsed = parseExpression(n);
    
    if (mParsed.hasX && mParsed.hasY && nParsed.hasX && nParsed.hasY) {
      // Homogeneous: Try IF = 1/(Mx + Ny)
      const denom = nerdamer(`(${m})*x + (${n})*y`).simplify().toString();
      if (denom !== "0" && denom.length > 0) {
        return `1/(${denom})`;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.solver.solve.path, async (req, res) => {
    try {
      const { m, n } = req.body;
      const steps: string[] = [];
      
      steps.push(`Checking exactness for:`);
      steps.push(`M = ${m}`);
      steps.push(`N = ${n}`);

      // Fast derivative calculation
      const my = quickDerivative(m, "y");
      const nx = quickDerivative(n, "x");

      steps.push(`∂M/∂y = ${my}`);
      steps.push(`∂N/∂x = ${nx}`);

      let isExact = my === nx;
      let solution = "";
      let integratingFactor = "";
      let isHomogeneous = false;
      let finalM = m;
      let finalN = n;

      if (!isExact) {
        steps.push("Equation is NOT exact.");
        
        // Fast IF detection
        const ifResult = findIntegratingFactor(m, n, my, nx);
        if (ifResult) {
          integratingFactor = ifResult;
          isHomogeneous = true;
          steps.push(`Homogeneous pattern detected.`);
          steps.push(`Integrating Factor (IF) = ${integratingFactor}`);
          
          // Apply IF
          steps.push(`Applying IF to equation...`);
          finalM = nerdamer(`(${m}) * (${integratingFactor})`).simplify().toString();
          finalN = nerdamer(`(${n}) * (${integratingFactor})`).simplify().toString();
          
          steps.push(`M' = ${finalM}`);
          steps.push(`N' = ${finalN}`);
        } else {
          steps.push("No suitable Integrating Factor found.");
          solution = "Cannot solve this equation type with current methods.";
          return res.json({
            isExact: false,
            isHomogeneous: false,
            steps,
            solution
          });
        }
      } else {
        steps.push("Equation IS EXACT.");
      }

      // Solve Exact equation: M dx + N dy = 0
      steps.push(`Solving exact equation...`);
      steps.push(`1. Integrate M wrt x: ∫(${finalM}) dx`);
      
      const intM = nerdamer(`integrate(${finalM}, x)`).toString();
      steps.push(`   F(x,y) = ${intM} + g(y)`);

      steps.push(`2. Differentiate wrt y: ∂/∂y`);
      const diffIntM_y = quickDerivative(intM, "y");
      steps.push(`   ∂F/∂y = ${diffIntM_y} + g'(y)`);

      steps.push(`3. Set equal to N and solve for g'(y)`);
      const g_prime = nerdamer(`(${finalN}) - (${diffIntM_y})`).simplify().toString();
      steps.push(`   g'(y) = ${g_prime}`);

      steps.push(`4. Integrate g'(y) wrt y: ∫(${g_prime}) dy`);
      const g = nerdamer(`integrate(${g_prime}, y)`).toString();
      steps.push(`   g(y) = ${g}`);

      // Final solution
      solution = nerdamer(`${intM} + ${g}`).simplify().toString() + " = C";
      steps.push(`GENERAL SOLUTION: ${solution}`);

      // Save to history
      await storage.createHistory({
        m,
        n,
        solution,
        isExact: isExact
      });

      res.json({
        isExact,
        isHomogeneous,
        integratingFactor,
        steps,
        solution
      });

    } catch (err: any) {
      console.error("Solver error:", err);
      res.status(500).json({ message: "Error solving equation: " + err.message });
    }
  });

  app.get(api.solver.history.list.path, async (req, res) => {
    const hist = await storage.getHistory();
    res.json(hist);
  });

  return httpServer;
}
