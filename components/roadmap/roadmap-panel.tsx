'use client';

import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  Flag,
  Layers,
  Loader2,
  Pencil,
  RotateCcw,
  Save,
  Sparkles,
  Target,
  Trash2,
  GitCompareArrows,
  Undo2,
  X,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { formatProjectDate } from '@/lib/projects/utils';
import {
  updateTaskAction,
  updatePhaseAction,
  restoreRoadmapVersionAction,
  deleteRoadmapVersionAction,
  reorderRoadmapTasksAction,
} from '@/app/dashboard/projects/[id]/roadmap/actions';
import { createJob } from '@/app/dashboard/jobs/actions';
import {
  SerializedRoadmap,
  SerializedPhase,
  SerializedTask,
} from '@/lib/roadmap/utils';
import {
  PRIORITY_COLORS,
  STATUS_COLORS,
  RISK_COLORS,
  ViewMode,
} from '@/lib/roadmap/constants';
import { roadmapTaskUpdateSchema, taskStatusSchema, type RoadmapTaskUpdateValues } from '@/lib/roadmap/validation';

interface RoadmapPanelProps {
  projectId: string;
  roadmap: SerializedRoadmap | null;
  versionHistory: Array<{
    analysisVersion: number;
    createdAt: string;
    generatedByAI: boolean;
  }>;
  currentVersion?: number;
  compareRoadmap?: SerializedRoadmap | null;
  isProjectDeleted?: boolean;
}

export function RoadmapPanel({
  projectId,
  roadmap,
  versionHistory,
  currentVersion,
  compareRoadmap,
  isProjectDeleted,
}: RoadmapPanelProps) {
  const [errorMessage, setErrorMessage] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const router = useRouter();

  const generateMutation = useMutation({
    mutationFn: () => createJob({ projectId, jobType: 'GenerateRoadmap' }),
    onSuccess: (res) => {
      if (res.success) {
        router.refresh();
      } else {
        setErrorMessage(res.error || 'Failed to generate roadmap');
      }
    },
    onError: () => {
      setErrorMessage('An unexpected error occurred');
    },
  });

  return (
    <div className="space-y-6">
      <RoadmapToolbar
        isGenerating={generateMutation.isPending}
        onGenerate={() => generateMutation.mutate()}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        disabled={isProjectDeleted}
      />
      {errorMessage && (
        <div className="p-4 bg-red-50 text-red-600 rounded-md">
          {errorMessage}
        </div>
      )}

      {!roadmap ? (
        <EmptyState
          isGenerating={generateMutation.isPending}
          onGenerate={() => generateMutation.mutate()}
          disabled={isProjectDeleted}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-6">
          <div className="space-y-6">
            <ProgressOverview roadmap={roadmap} />
            <div className="grid gap-6 lg:grid-cols-2">
              <MilestoneCard roadmap={roadmap} />
              <DependencyGraph roadmap={roadmap} />
            </div>
            {compareRoadmap && <RoadmapComparison current={roadmap} comparison={compareRoadmap} />}
            {viewMode === 'timeline' ? (
              <RoadmapTimeline roadmap={roadmap} />
            ) : viewMode === 'kanban' ? (
              <RoadmapKanban roadmap={roadmap} projectId={projectId} disabled={isProjectDeleted} />
            ) : (
              <div className="space-y-4">
                {roadmap.phases.map((phase) => (
                  <PhaseCard
                    key={phase.id}
                    phase={phase}
                    projectId={projectId}
                    disabled={isProjectDeleted}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="hidden xl:block">
            <RoadmapHistory
              projectId={projectId}
              versionHistory={versionHistory}
              currentVersion={currentVersion || roadmap.analysisVersion}
              disabled={isProjectDeleted}
              compareVersion={compareRoadmap?.analysisVersion}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function RoadmapComparison({ current, comparison }: { current: SerializedRoadmap; comparison: SerializedRoadmap }) {
  const taskCount = (roadmap: SerializedRoadmap) => roadmap.phases.reduce((total, phase) => total + phase.tasks.length, 0);
  return (
    <Card aria-label={`Comparison between roadmap versions ${current.analysisVersion} and ${comparison.analysisVersion}`}>
      <CardHeader><CardTitle className="text-base">Compare v{current.analysisVersion} with v{comparison.analysisVersion}</CardTitle></CardHeader>
      <CardContent className="grid gap-3 text-sm sm:grid-cols-3">
        <div><p className="text-muted-foreground">Phases</p><p className="font-semibold">{current.phases.length} / {comparison.phases.length}</p></div>
        <div><p className="text-muted-foreground">Tasks</p><p className="font-semibold">{taskCount(current)} / {taskCount(comparison)}</p></div>
        <div><p className="text-muted-foreground">Duration</p><p className="font-semibold">{current.estimatedDuration} / {comparison.estimatedDuration}</p></div>
      </CardContent>
    </Card>
  );
}

export function RoadmapToolbar({
  isGenerating,
  onGenerate,
  viewMode,
  onViewModeChange,
  disabled,
}: {
  isGenerating: boolean;
  onGenerate: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Execution Roadmap</h2>
        <p className="text-muted-foreground">
          Step-by-step actionable plan for your startup
        </p>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex bg-muted p-1 rounded-md">
          <Button
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('list')}
          >
            List
          </Button>
          <Button
            variant={viewMode === 'timeline' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('timeline')}
          >
            Timeline
          </Button>
          <Button
            variant={viewMode === 'kanban' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('kanban')}
          >
            Kanban
          </Button>
        </div>
      <GenerateRoadmapButton
        isGenerating={isGenerating}
        onClick={onGenerate}
        disabled={disabled}
        />
      </div>
    </div>
  );
}

export function GenerateRoadmapButton({
  isGenerating,
  onClick,
  disabled,
}: {
  isGenerating: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      onClick={onClick}
      disabled={isGenerating || disabled}
      className="bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-700 hover:to-rose-700 text-white border-0"
    >
      {isGenerating ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      {isGenerating ? 'Generating...' : 'Generate Roadmap'}
    </Button>
  );
}

function EmptyState({
  isGenerating,
  onGenerate,
  disabled,
}: {
  isGenerating: boolean;
  onGenerate: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border rounded-lg bg-card/50">
      <div className="p-4 rounded-full bg-orange-500/10 mb-4 ring-8 ring-orange-500/5">
        <Layers className="h-8 w-8 text-orange-500" />
      </div>
      <h3 className="text-xl font-semibold mb-2">No Roadmap Generated Yet</h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        Generate an AI-powered step-by-step execution plan based on your lean
        canvas, competitor analysis, and market strategy.
      </p>
      <GenerateRoadmapButton
        isGenerating={isGenerating}
        onClick={onGenerate}
        disabled={disabled}
      />
    </div>
  );
}

export function ProgressOverview({ roadmap }: { roadmap: SerializedRoadmap }) {
  const allTasks = roadmap.phases.flatMap((p) => p.tasks);
  const doneTasks = allTasks.filter((t) => t.status === 'Done').length;
  const progressPercent = allTasks.length > 0 ? Math.round((doneTasks / allTasks.length) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{roadmap.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{roadmap.overview}</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Clock3 className="h-3 w-3" />
            {roadmap.estimatedDuration}
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <Target className="h-3 w-3" />
            {roadmap.successProbability} Success Prob.
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>
              {roadmap.phases.length} Phases • {allTasks.length} Tasks
            </span>
            <span className="font-medium">{progressPercent}% Completed</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function MilestoneCard({ roadmap }: { roadmap: SerializedRoadmap }) {
  return (
    <Card aria-label="Roadmap milestones">
      <CardHeader><CardTitle className="text-base flex items-center gap-2"><Flag className="h-4 w-4" /> Milestones</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {roadmap.phases.map((phase) => (
          <div key={phase.id} className="flex items-start gap-3 text-sm">
            <Badge variant="outline" className="shrink-0">{phase.order}</Badge>
            <div><p className="font-medium">{phase.title}</p><p className="text-muted-foreground">{phase.estimatedDuration}</p></div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function DependencyGraph({ roadmap }: { roadmap: SerializedRoadmap }) {
  const tasks = roadmap.phases.flatMap((phase) => phase.tasks.map((task) => ({ task, phaseTitle: phase.title })));
  const dependentTasks = tasks.filter(({ task }) => task.dependencies.length > 0);
  return (
    <Card aria-label="Task dependency graph">
      <CardHeader><CardTitle className="text-base">Dependencies</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {dependentTasks.length ? dependentTasks.slice(0, 5).map(({ task, phaseTitle }) => (
          <div key={task.id} className="rounded-md border p-3 text-sm">
            <p className="font-medium">{task.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{phaseTitle}: depends on {task.dependencies.join(', ')}</p>
          </div>
        )) : <p className="text-sm text-muted-foreground">No task dependencies have been defined.</p>}
      </CardContent>
    </Card>
  );
}

export function RoadmapTimeline({ roadmap }: { roadmap: SerializedRoadmap }) {
  return (
    <ol aria-label="Roadmap timeline" className="space-y-4 relative pl-4 border-l-2 border-muted ml-4">
      {roadmap.phases.map((phase) => (
        <li key={phase.id} className="relative">
          <div className="absolute -left-[21px] top-4 w-3 h-3 rounded-full bg-primary border-2 border-background" />
          <Card>
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <h4 className="font-semibold">{phase.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {phase.estimatedDuration}
                </p>
              </div>
              <Badge variant="secondary">{phase.tasks.length} tasks</Badge>
            </CardContent>
          </Card>
        </li>
      ))}
    </ol>
  );
}

function RoadmapKanban({ roadmap, projectId, disabled }: { roadmap: SerializedRoadmap; projectId: string; disabled?: boolean }) {
  const statuses = ['Todo', 'InProgress', 'Done'] as const;
  const tasks: Array<SerializedTask & { phaseTitle: string }> = roadmap.phases.flatMap((phase) =>
    phase.tasks.map((task) => ({ ...task, phaseTitle: phase.title }))
  );

  return (
    <div aria-label="Roadmap kanban board" className="grid gap-4 lg:grid-cols-3">
      {statuses.map((status) => (
        <Card key={status}>
          <CardHeader className="pb-3"><CardTitle className="text-base">{status === 'InProgress' ? 'In progress' : status}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {tasks.filter((task) => task.status === status).map((task) => (
              <div key={task.id} className="rounded-md border p-3 text-sm">
                <p className="font-medium">{task.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{task.phaseTitle}</p>
                <Select value={task.status} disabled={disabled} onValueChange={(value) => void updateTaskAction(projectId, task.id, { status: value })}>
                  <SelectTrigger aria-label={`Set status for ${task.title}`} className="mt-3 h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>{statuses.map((item) => <SelectItem key={item} value={item}>{item === 'InProgress' ? 'In progress' : item}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            ))}
            {tasks.every((task) => task.status !== status) && <p className="text-sm text-muted-foreground">No tasks</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function PhaseCard({
  phase,
  projectId,
  disabled,
}: {
  phase: SerializedPhase;
  projectId: string;
  disabled?: boolean;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <Card>
      <CardHeader
        className="cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="h-6 w-6 flex items-center justify-center p-0 rounded-full">
              {phase.order}
            </Badge>
            <CardTitle className="text-lg">{phase.title}</CardTitle>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {phase.estimatedDuration}
            </Badge>
            {expanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="space-y-6 pt-0">
          <p className="text-sm text-muted-foreground">{phase.description}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h5 className="font-semibold mb-2 flex items-center gap-1">
                <Target className="h-4 w-4 text-blue-500" /> Objectives
              </h5>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                {phase.objectives.map((obj, i) => (
                  <li key={i}>{obj}</li>
                ))}
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-2 flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Success Criteria
              </h5>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                {phase.successCriteria.map((crit, i) => (
                  <li key={i}>{crit}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="space-y-3">
            <h5 className="font-semibold">Tasks</h5>
            {phase.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                projectId={projectId}
                phaseId={phase.id}
                orderedTaskIds={phase.tasks.map((phaseTask) => phaseTask.id)}
                disabled={disabled}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export function TaskCard({
  task,
  projectId,
  phaseId,
  orderedTaskIds,
  disabled,
}: {
  task: SerializedTask;
  projectId: string;
  phaseId: string;
  orderedTaskIds: string[];
  disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleStatusChange = async (val: string) => {
    if (disabled) return;
    const status = taskStatusSchema.safeParse(val);
    if (status.success) await updateTaskAction(projectId, task.id, { status: status.data });
  };

  if (editing) {
    return (
      <TaskEditor
        task={task}
        projectId={projectId}
        onClose={() => setEditing(false)}
      />
    );
  }

  return (
    <div
      className={cn('border rounded-lg p-4 space-y-3 bg-card', isDragging && 'opacity-50')}
      draggable={!disabled}
      onDragStart={(event) => { event.dataTransfer.setData('text/plain', task.id); setIsDragging(true); }}
      onDragEnd={() => setIsDragging(false)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        const draggedId = event.dataTransfer.getData('text/plain');
        if (!draggedId || draggedId === task.id || !orderedTaskIds.includes(draggedId)) return;
        const nextOrder = orderedTaskIds.filter((id) => id !== draggedId);
        nextOrder.splice(nextOrder.indexOf(task.id), 0, draggedId);
        void reorderRoadmapTasksAction(projectId, phaseId, nextOrder);
      }}
      aria-label={`Task: ${task.title}. Drag to reorder within its phase.`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h6 className="font-medium">{task.title}</h6>
            <Badge variant="outline" className={cn(PRIORITY_COLORS[task.priority as keyof typeof PRIORITY_COLORS])}>
              {task.priority}
            </Badge>
            <RiskIndicator level={task.riskLevel} />
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {task.description}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select value={task.status} onValueChange={handleStatusChange} disabled={disabled}>
            <SelectTrigger className={cn('h-8 w-[120px]', STATUS_COLORS[task.status as keyof typeof STATUS_COLORS])}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todo">Todo</SelectItem>
              <SelectItem value="InProgress">In Progress</SelectItem>
              <SelectItem value="Done">Done</SelectItem>
            </SelectContent>
          </Select>
          {!disabled && (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock3 className="h-3 w-3" /> {task.estimatedHours}h
        </span>
        <span className="flex items-center gap-1">
          <Target className="h-3 w-3" /> {task.owner}
        </span>
        {task.kpi && <KPICard kpi={task.kpi} />}
      </div>
    </div>
  );
}

function TaskEditor({
  task,
  projectId,
  onClose,
}: {
  task: SerializedTask;
  projectId: string;
  onClose: () => void;
}) {
  const form = useForm<RoadmapTaskUpdateValues>({
    resolver: zodResolver(roadmapTaskUpdateSchema),
    defaultValues: {
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      estimatedHours: task.estimatedHours,
      owner: task.owner,
      kpi: task.kpi,
      successCriteria: task.successCriteria,
    },
  });

  const handleSave = form.handleSubmit(async (data) => {
    const result = await updateTaskAction(projectId, task.id, data);
    if (result.success) onClose();
    else form.setError('root', { message: result.error });
  });

  const watchedValues = form.watch();
  const draftKey = JSON.stringify(watchedValues);

  useEffect(() => {
    if (!form.formState.isDirty || form.formState.isSubmitting) return;
    const timer = window.setTimeout(() => {
      void form.handleSubmit(async (data) => {
        const result = await updateTaskAction(projectId, task.id, data);
        if (result.success) form.reset(data);
        else form.setError('root', { message: result.error });
      })();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [draftKey, form, projectId, task.id]);

  return (
    <form onSubmit={handleSave} className="border rounded-lg p-4 space-y-4 bg-muted/30">
      <div className="grid gap-4">
        <Input {...form.register('title')} aria-label="Task title" placeholder="Task Title" />
        <Textarea {...form.register('description')} aria-label="Task description" placeholder="Description" rows={2} />
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">Priority</label>
            <Select value={form.watch('priority')} onValueChange={(value) => form.setValue('priority', value as RoadmapTaskUpdateValues['priority'], { shouldValidate: true })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Status</label>
            <Select value={form.watch('status')} onValueChange={(value) => form.setValue('status', value as RoadmapTaskUpdateValues['status'], { shouldValidate: true })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todo">Todo</SelectItem>
                <SelectItem value="InProgress">In Progress</SelectItem>
                <SelectItem value="Done">Done</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Hours</label>
            <Input type="number" aria-label="Estimated hours" {...form.register('estimatedHours', { valueAsNumber: true })} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Owner</label>
            <Input aria-label="Task owner" {...form.register('owner')} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium">KPI</label>
            <Input aria-label="Task KPI" {...form.register('kpi')} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium">Success Criteria</label>
            <Input aria-label="Task success criteria" {...form.register('successCriteria')} />
          </div>
        </div>
      </div>

      {form.formState.errors.root && <p className="text-sm text-destructive" role="alert">{form.formState.errors.root.message}</p>}
      <div className="flex justify-end gap-2 pt-2 border-t">
        <p className="mr-auto self-center text-xs text-muted-foreground" aria-live="polite">
          {form.formState.isSubmitting ? 'Saving…' : 'Changes save automatically'}
        </p>
        <Button type="button" variant="ghost" onClick={onClose} disabled={form.formState.isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 mr-2" />} Save
        </Button>
      </div>
    </form>
  );
}

export function KPICard({ kpi }: { kpi: string }) {
  return (
    <span className="flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-xs">
      <Zap className="h-3 w-3" /> {kpi}
    </span>
  );
}

export function RiskIndicator({ level }: { level: string }) {
  return (
    <span className={cn('flex items-center gap-1 text-xs font-medium', RISK_COLORS[level as keyof typeof RISK_COLORS])}>
      <AlertTriangle className="h-3 w-3" /> Risk: {level}
    </span>
  );
}

export function RoadmapHistory({
  projectId,
  versionHistory,
  currentVersion,
  disabled,
  compareVersion,
}: {
  projectId: string;
  versionHistory: Array<{ analysisVersion: number; createdAt: string; generatedByAI: boolean }>;
  currentVersion: number;
  disabled?: boolean;
  compareVersion?: number;
}) {
  const router = useRouter();

  const handleRestore = async (version: number) => {
    if (disabled) return;
    const result = await restoreRoadmapVersionAction(projectId, version);
    if (result.success) router.refresh();
  };

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <RotateCcw className="h-4 w-4" /> Version History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {versionHistory.map((v) => (
            <div
              key={v.analysisVersion}
              className={cn(
                'group flex items-start gap-3 p-2 rounded-md transition-colors relative cursor-pointer',
                v.analysisVersion === currentVersion
                  ? 'bg-primary/10'
                  : 'hover:bg-muted'
              )}
              onClick={() => {
                if (v.analysisVersion !== currentVersion) {
                  router.push(`?tab=roadmap&roadmapVersion=${v.analysisVersion}`);
                }
              }}
            >
              <div
                className={cn(
                  'mt-1 h-2 w-2 rounded-full shrink-0',
                  v.analysisVersion === currentVersion ? 'bg-primary' : 'bg-muted-foreground/30'
                )}
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">v{v.analysisVersion}</span>
                  {v.analysisVersion !== currentVersion && !disabled && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRestore(v.analysisVersion);
                      }}
                      title="Restore this version"
                    >
                      <Undo2 className="h-3 w-3" />
                    </Button>
                  )}
                  {v.analysisVersion !== currentVersion && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn('h-6 w-6', compareVersion === v.analysisVersion && 'bg-muted')}
                      aria-label={`Compare roadmap version ${v.analysisVersion}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        router.push(`?tab=roadmap&roadmapVersion=${currentVersion}&compareRoadmapVersion=${v.analysisVersion}`);
                      }}
                    >
                      <GitCompareArrows className="h-3 w-3" />
                    </Button>
                  )}
                  {!disabled && versionHistory.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label={`Delete roadmap version ${v.analysisVersion}`}
                      onClick={async (event) => {
                        event.stopPropagation();
                        if (window.confirm(`Delete roadmap version ${v.analysisVersion}?`)) {
                          await deleteRoadmapVersionAction(projectId, v.analysisVersion);
                          router.refresh();
                        }
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {formatProjectDate(v.createdAt)}
                </p>
                {v.generatedByAI && (
                  <Badge variant="secondary" className="mt-1 text-[10px] px-1 h-4">
                    AI Generated
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
