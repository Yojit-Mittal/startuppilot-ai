import type { ExecutionRoadmap, RoadmapPhase, RoadmapTask } from '@prisma/client';

export type SerializedTask = Omit<RoadmapTask, 'createdAt' | 'updatedAt'> & { createdAt: string; updatedAt: string };
export type SerializedPhase = Omit<RoadmapPhase, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
  tasks: SerializedTask[];
};
export type SerializedRoadmap = Omit<ExecutionRoadmap, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
  phases: SerializedPhase[];
};

function serializeDates<T extends { createdAt: Date; updatedAt: Date }>(r: T) {
  return { ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() };
}

export type FullRoadmap = ExecutionRoadmap & {
  phases: (RoadmapPhase & { tasks: RoadmapTask[] })[];
};

export function serializeRoadmap(r: FullRoadmap): SerializedRoadmap {
  return {
    ...serializeDates(r),
    phases: r.phases
      .sort((a, b) => a.order - b.order)
      .map(p => ({
        ...serializeDates(p),
        tasks: p.tasks.map(t => serializeDates(t)),
      })),
  };
}
