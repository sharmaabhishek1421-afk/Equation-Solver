import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type SolveRequest, type SolveResponse } from "@shared/routes";

// Solve differential equation
export function useSolveEquation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: SolveRequest) => {
      // Validate inputs using shared schema before sending
      const validated = api.solver.solve.input.parse(data);
      
      const res = await fetch(api.solver.solve.path, {
        method: api.solver.solve.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.solver.solve.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        if (res.status === 500) {
          throw new Error("System malfunction. Calculation engine failure.");
        }
        throw new Error("Connection lost.");
      }

      return api.solver.solve.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Refresh history log after successful solve
      queryClient.invalidateQueries({ queryKey: [api.solver.history.list.path] });
    }
  });
}

// Fetch calculation history
export function useHistory() {
  return useQuery({
    queryKey: [api.solver.history.list.path],
    queryFn: async () => {
      const res = await fetch(api.solver.history.list.path);
      if (!res.ok) throw new Error("Failed to retrieve command history.");
      return api.solver.history.list.responses[200].parse(await res.json());
    },
  });
}
