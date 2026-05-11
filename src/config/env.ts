import { API_BASE_URL } from '@env';
import { z } from 'zod';

const ClientEnvSchema = z.object({
  API_BASE_URL: z.url(),
});

const rawApiBaseUrl = API_BASE_URL?.trim() || 'http://localhost:4000';
const parsedEnv = ClientEnvSchema.safeParse({ API_BASE_URL: rawApiBaseUrl });

export const apiBaseUrl = parsedEnv.success
  ? parsedEnv.data.API_BASE_URL.replace(/\/$/, '')
  : 'http://localhost:4000';
