import { z } from 'zod';
import { insertDailyLogSchema, dailyLogs } from './schema';

// This file defines the types, but the frontend will primarily use LocalStorage.
// We keep the structure to satisfy the project standards.

export const api = {
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs' as const,
      responses: {
        200: z.array(z.custom<typeof dailyLogs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/logs' as const,
      input: insertDailyLogSchema,
      responses: {
        201: z.custom<typeof dailyLogs.$inferSelect>(),
      },
    },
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
