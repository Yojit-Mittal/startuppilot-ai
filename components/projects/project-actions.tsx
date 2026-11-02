"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, Heart, RotateCcw, Trash2 } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { archiveProject, deleteProject, favoriteProject, restoreProject } from "@/app/dashboard/projects/actions";
import { cn } from "@/lib/utils";

type ProjectActionsProps = {
  projectId: string;
  isFavorite: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  compact?: boolean;
};

export function ProjectActions({ projectId, isFavorite, isArchived, isDeleted, compact }: ProjectActionsProps) {
  const queryClient = useQueryClient();
  const [optimisticFavorite, setOptimisticFavorite] = useOptimistic(isFavorite);
  const [isFavoritePending, startFavoriteTransition] = useTransition();

  const archiveMutation = useMutation({
    mutationFn: (archived: boolean) => archiveProject(projectId, archived),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });

  const restoreMutation = useMutation({
    mutationFn: () => restoreProject(projectId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });

  function toggleFavorite() {
    startFavoriteTransition(async () => {
      setOptimisticFavorite(!optimisticFavorite);
      await favoriteProject(projectId, !optimisticFavorite);
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
    });
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", compact && "gap-1")}>
      {!isDeleted && (
        <Button
          type="button"
          variant={optimisticFavorite ? "secondary" : "outline"}
          size={compact ? "icon" : "sm"}
          onClick={toggleFavorite}
          disabled={isFavoritePending}
          aria-label={optimisticFavorite ? "Remove from favorites" : "Add to favorites"}
          className={compact ? "h-8 w-8" : "gap-2"}
        >
          <Heart className={cn("h-4 w-4", optimisticFavorite && "fill-current text-rose-500")} />
          {!compact && (optimisticFavorite ? "Favorited" : "Favorite")}
        </Button>
      )}

      {isDeleted ? (
        <Button
          type="button"
          variant="outline"
          size={compact ? "icon" : "sm"}
          onClick={() => restoreMutation.mutate()}
          loading={restoreMutation.isPending}
          aria-label="Restore project"
          className={compact ? "h-8 w-8" : "gap-2"}
        >
          <RotateCcw className="h-4 w-4" />
          {!compact && "Restore"}
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size={compact ? "icon" : "sm"}
          onClick={() => archiveMutation.mutate(!isArchived)}
          loading={archiveMutation.isPending}
          aria-label={isArchived ? "Restore from archive" : "Archive project"}
          className={compact ? "h-8 w-8" : "gap-2"}
        >
          {isArchived ? <ArchiveRestore className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
          {!compact && (isArchived ? "Unarchive" : "Archive")}
        </Button>
      )}

      {!isDeleted && <ProjectDeleteDialog projectId={projectId} compact={compact} />}
    </div>
  );
}

function ProjectDeleteDialog({ projectId, compact }: { projectId: string; compact?: boolean }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const deleteMutation = useMutation({
    mutationFn: () => deleteProject(projectId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
      setOpen(false);
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size={compact ? "icon" : "sm"} aria-label="Delete project" className={compact ? "h-8 w-8" : "gap-2"}>
          <Trash2 className="h-4 w-4" />
          {!compact && "Delete"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete project?</DialogTitle>
          <DialogDescription>
            This moves the project into deleted projects. You can restore it later from the deleted filter.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={() => deleteMutation.mutate()} loading={deleteMutation.isPending}>
            Move to deleted
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
