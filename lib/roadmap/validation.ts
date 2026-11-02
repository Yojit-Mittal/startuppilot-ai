import { z } from 'zod';

export const taskPrioritySchema = z.enum(['High', 'Medium', 'Low']);
export const taskStatusSchema = z.enum(['Todo', 'InProgress', 'Done']);
export const riskLevelSchema = z.enum(['High', 'Medium', 'Low']);

export const roadmapTaskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  priority: taskPrioritySchema,
  status: taskStatusSchema.default('Todo'),
  estimatedHours: z.number().int().min(0),
  owner: z.string(),
  dependencies: z.array(z.string()),
  deliverables: z.array(z.string()),
  successCriteria: z.string(),
  riskLevel: riskLevelSchema,
  kpi: z.string(),
  dueDate: z.string().optional().nullable(),
  order: z.number().int().nonnegative().optional(),
});

export const roadmapTaskUpdateSchema = roadmapTaskSchema.partial().extend({
  estimatedHours: z.number().int().min(0).max(10_000).optional(),
});

export const roadmapPhaseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  order: z.number().int(),
  estimatedDuration: z.string(),
  objectives: z.array(z.string()),
  successCriteria: z.array(z.string()),
  tasks: z.array(roadmapTaskSchema),
});

export const executionRoadmapSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  overview: z.string().min(1, 'Overview is required'),
  estimatedDuration: z.string(),
  successProbability: z.string(),
  phases: z.array(roadmapPhaseSchema).min(1),
});

export const roadmapPhaseUpdateSchema = roadmapPhaseSchema.partial().omit({ tasks: true, order: true });
export const roadmapUpdateSchema = executionRoadmapSchema.partial().omit({ phases: true });

export const roadmapQuerySchema = z.object({
  roadmapVersion: z.coerce.number().int().min(1).optional().catch(undefined),
  compareRoadmapVersion: z.coerce.number().int().min(1).optional().catch(undefined),
});

export type TaskPriorityValue = z.infer<typeof taskPrioritySchema>;
export type TaskStatusValue = z.infer<typeof taskStatusSchema>;
export type RiskLevelValue = z.infer<typeof riskLevelSchema>;
export type RoadmapTaskValues = z.infer<typeof roadmapTaskSchema>;
export type RoadmapPhaseValues = z.infer<typeof roadmapPhaseSchema>;
export type ExecutionRoadmapValues = z.infer<typeof executionRoadmapSchema>;
export type RoadmapTaskUpdateValues = z.infer<typeof roadmapTaskUpdateSchema>;
