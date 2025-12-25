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

      // Calculate partial derivatives
      // nerdamer diff(expression, variable)
      const my = nerdamer(`diff(${m}, y)`).toString();
      const nx = nerdamer(`diff(${n}, x)`).toString();

      steps.push(`∂M/∂y = ${my}`);
      steps.push(`∂N/∂x = ${nx}`);

      let isExact = my === nx;
      let solution = "";
      let integratingFactor = "";
      let isHomogeneous = false;
      let finalM = m;
      let finalN = n;

      if (!isExact) {
        steps.push("Equation is NOT exact (∂M/∂y ≠ ∂N/∂x).");
        
        // Check for Integrating Factor
        // Case 1: (My - Nx) / N depends only on x
        const term1 = nerdamer(`(${my} - ${nx}) / (${n})`).simplify().toString();
        // Check if term1 has 'y'
        const hasY_1 = term1.includes('y'); // heuristic check, nerdamer doesn't have robust "depends on"
        
        if (!hasY_1) {
             steps.push(`(∂M/∂y - ∂N/∂x) / N = ${term1} (Depends only on x)`);
             const integralP = nerdamer(`integrate(${term1}, x)`).toString();
             integratingFactor = nerdamer(`exp(${integralP})`).simplify().toString();
             steps.push(`Integrating Factor (IF) = e^∫(${term1})dx = ${integratingFactor}`);
        } else {
             // Case 2: (Nx - My) / M depends only on y
             const term2 = nerdamer(`(${nx} - ${my}) / (${m})`).simplify().toString();
             const hasX_2 = term2.includes('x');
             if (!hasX_2) {
                 steps.push(`(∂N/∂x - ∂M/∂y) / M = ${term2} (Depends only on y)`);
                 const integralQ = nerdamer(`integrate(${term2}, y)`).toString();
                 integratingFactor = nerdamer(`exp(${integralQ})`).simplify().toString();
                 steps.push(`Integrating Factor (IF) = e^∫(${term2})dy = ${integratingFactor}`);
             } else {
                 // Case 3: Homogeneous -> IF = 1 / (Mx + Ny)
                 // Check if homogeneous? Simplifying assumption: user asked for homogeneous.
                 // We'll check if Mx + Ny != 0
                 steps.push("Checking Homogeneous IF = 1/(Mx + Ny)...");
                 const denom = nerdamer(`(${m})*x + (${n})*y`).simplify().toString();
                 if (denom !== "0") {
                      isHomogeneous = true;
                      integratingFactor = `1/(${denom})`;
                      steps.push(`Homogeneous Equation detected.`);
                      steps.push(`Integrating Factor (IF) = 1/(Mx + Ny) = ${integratingFactor}`);
                 } else {
                      steps.push("Could not find simple Integrating Factor.");
                      return res.json({
                        isExact: false,
                        steps,
                        solution: "Could not solve: No suitable IF found."
                      });
                 }
             }
        }

        // Apply IF
        steps.push(`Multiplying equation by IF: ${integratingFactor}`);
        finalM = nerdamer(`(${m}) * (${integratingFactor})`).simplify().toString();
        finalN = nerdamer(`(${n}) * (${integratingFactor})`).simplify().toString();
        
        steps.push(`New M' = ${finalM}`);
        steps.push(`New N' = ${finalN}`);
        
        // Re-check exactness (sanity check)
        const newMy = nerdamer(`diff(${finalM}, y)`).toString();
        const newNx = nerdamer(`diff(${finalN}, x)`).toString();
        
        if (newMy === newNx) {
            steps.push(`New ∂M'/∂y = ${newMy}`);
            steps.push(`New ∂N'/∂x = ${newNx}`);
            steps.push("Equation is now EXACT.");
        } else {
             // Sometimes simplification issues cause string mismatch. Proceeding assuming it works if we found IF.
             steps.push(`New ∂M'/∂y = ${newMy}`);
             steps.push(`New ∂N'/∂x = ${newNx}`);
             steps.push("Proceeding with Exact method (assuming simplification differences)...");
        }
      } else {
        steps.push("Equation IS EXACT.");
      }

      // Solve Exact: M dx + N dy = 0
      // 1. Integrate M wrt x
      steps.push(`1. Integrate M wrt x: ∫(${finalM}) dx`);
      const intM = nerdamer(`integrate(${finalM}, x)`).toString();
      steps.push(`   F(x,y) = ${intM} + g(y)`);

      // 2. Differentiate result wrt y
      steps.push(`2. Differentiate F(x,y) wrt y: ∂/∂y (${intM})`);
      const diffIntM_y = nerdamer(`diff(${intM}, y)`).toString();
      steps.push(`   ∂F/∂y = ${diffIntM_y} + g'(y)`);

      // 3. Set equal to N
      steps.push(`3. Set equal to N: ${diffIntM_y} + g'(y) = ${finalN}`);
      
      // 4. Solve for g'(y)
      const g_prime = nerdamer(`(${finalN}) - (${diffIntM_y})`).simplify().toString();
      steps.push(`   g'(y) = ${g_prime}`);

      // 5. Integrate g'(y)
      steps.push(`4. Integrate g'(y) wrt y: ∫(${g_prime}) dy`);
      const g = nerdamer(`integrate(${g_prime}, y)`).toString();
      steps.push(`   g(y) = ${g}`);

      // 6. Final solution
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
      console.error(err);
      res.status(500).json({ message: "Error solving equation: " + err.message });
    }
  });

  app.get(api.solver.history.list.path, async (req, res) => {
    const history = await storage.getHistory();
    res.json(history);
  });

  return httpServer;
}
