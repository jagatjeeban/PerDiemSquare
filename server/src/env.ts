import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });

const ServerEnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  SQUARE_ACCESS_TOKEN: z.string().min(1, 'SQUARE_ACCESS_TOKEN is required'),
  SQUARE_BASE_URL: z.url().default('https://connect.squareupsandbox.com'),
  SQUARE_VERSION: z.string().min(1).default('2026-01-22'),
});

export const serverEnv = ServerEnvSchema.parse(process.env);
