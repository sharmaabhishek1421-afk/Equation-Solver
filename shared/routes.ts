import { z } from 'zod';
import { insertHistorySchema, solveRequestSchema, history } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  solver: {
    solve: {
      method: 'POST' as const,
      path: '/api/solve',
      input: solveRequestSchema,
      responses: {
        200: z.object({
          isExact: z.boolean(),
          isHomogeneous: z.boolean().optional(),
          integratingFactor: z.string().optional(),
          steps: z.array(z.string()),
          solution: z.string(),
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    history: {
      list: {
        method: 'GET' as const,
        path: '/api/history',
        responses: {
          200: z.array(z.custom<typeof history.$inferSelect>()),
        },
      },
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type SolveRequest = z.infer<typeof api.solver.solve.input>;
export type SolveResponse = z.infer<typeof api.solver.solve.responses[200]>;
