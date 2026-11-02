import { z } from 'zod';

export const healthRefreshSchema = z.object({
  projectId: z.string().uuid(),
});

export type HealthRefreshInput = z.infer<typeof healthRefreshSchema>;
