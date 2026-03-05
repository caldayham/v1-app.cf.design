"use client";

import { useState, useOptimistic, startTransition } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { KanbanColumn } from "./kanban-column";
import { KanbanListView } from "./kanban-list-view";
import { CreateEngagementDialog } from "./create-engagement-dialog";
import { updateEngagementStage } from "@/app/(dashboard)/pipeline/actions";
import { useIsMobile } from "@/hooks/use-is-mobile";
import {
  PIPELINE_STAGES,
  STAGE_LABELS,
  type EngagementWithContact,
} from "@/types/pipeline";
import type { EngagementStage } from "@/types/database";

interface KanbanBoardProps {
  engagements: EngagementWithContact[];
}

export function KanbanBoard({ engagements }: KanbanBoardProps) {
  const isMobile = useIsMobile();

  // Stage filter: which stages are visible
  const [visibleStages, setVisibleStages] = useState<Set<EngagementStage>>(
    new Set(PIPELINE_STAGES)
  );

  // Optimistic updates for drag operations
  const [optimisticEngagements, setOptimistic] = useOptimistic(
    engagements,
    (current, update: { id: string; stage: EngagementStage }) =>
      current.map((e) =>
        e.id === update.id
          ? { ...e, stage: update.stage, updated_at: new Date().toISOString() }
          : e
      )
  );

  function toggleStage(stage: EngagementStage) {
    setVisibleStages((prev) => {
      const next = new Set(prev);
      if (next.has(stage)) {
        // Don't allow hiding all stages
        if (next.size > 1) next.delete(stage);
      } else {
        next.add(stage);
      }
      return next;
    });
  }

  async function handleDragEnd(event: {
    operation: { source: { id: unknown; data?: unknown } | null; target: { id: unknown; data?: unknown } | null };
    canceled: boolean;
  }) {
    const { source, target } = event.operation;

    if (!source || !target) return;

    // Get the card's engagement ID and current stage from the source
    const engagementId = String(source.id);
    const engagement = optimisticEngagements.find(
      (e) => e.id === engagementId
    );
    if (!engagement) return;

    // Target is the column (droppable) - its ID is the stage name
    const targetId = String(target.id);

    // Determine new stage: if target is a stage column, use it;
    // if target is another card, use that card's group (stage)
    let newStage: EngagementStage;
    if (PIPELINE_STAGES.includes(targetId as EngagementStage)) {
      newStage = targetId as EngagementStage;
    } else {
      // Target might be another sortable card - check its data
      const targetData = target.data as { stage?: EngagementStage } | undefined;
      if (targetData?.stage) {
        newStage = targetData.stage;
      } else {
        return;
      }
    }

    const oldStage = engagement.stage;
    if (oldStage === newStage) return;

    // Optimistic update
    startTransition(() => {
      setOptimistic({ id: engagementId, stage: newStage });
    });

    // Server action
    try {
      await updateEngagementStage(engagementId, newStage, oldStage);
    } catch (error) {
      console.error("Failed to update engagement stage:", error);
    }
  }

  // Group engagements by stage
  const grouped = PIPELINE_STAGES.reduce(
    (acc, stage) => {
      acc[stage] = optimisticEngagements.filter((e) => e.stage === stage);
      return acc;
    },
    {} as Record<EngagementStage, EngagementWithContact[]>
  );

  return (
    <div>
      {/* Header: filter bar + create button */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {PIPELINE_STAGES.map((stage) => (
            <button
              key={stage}
              onClick={() => toggleStage(stage)}
              className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-medium transition ${
                visibleStages.has(stage)
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {STAGE_LABELS[stage]}
            </button>
          ))}
        </div>
        <CreateEngagementDialog />
      </div>

      {/* Conditional: list view on mobile, kanban on desktop */}
      {isMobile ? (
        <KanbanListView
          engagements={optimisticEngagements}
          visibleStages={visibleStages}
        />
      ) : (
        <DragDropProvider onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {PIPELINE_STAGES.filter((stage) => visibleStages.has(stage)).map(
              (stage) => (
                <KanbanColumn
                  key={stage}
                  stage={stage}
                  engagements={grouped[stage]}
                />
              )
            )}
          </div>
        </DragDropProvider>
      )}
    </div>
  );
}
