"use client";

import { useDroppable } from "@dnd-kit/react";
import { KanbanCard } from "./kanban-card";
import type { EngagementStage } from "@/types/database";
import type { EngagementWithContact } from "@/types/pipeline";
import { STAGE_LABELS } from "@/types/pipeline";

const STAGE_COLORS: Record<EngagementStage, string> = {
  interest: "bg-blue-500",
  consultation: "bg-purple-500",
  design: "bg-indigo-500",
  build: "bg-amber-500",
  publication: "bg-emerald-500",
  integration: "bg-teal-500",
};

interface KanbanColumnProps {
  stage: EngagementStage;
  engagements: EngagementWithContact[];
}

export function KanbanColumn({ stage, engagements }: KanbanColumnProps) {
  const { ref, isDropTarget } = useDroppable({
    id: stage,
  });

  return (
    <div className="flex min-w-[280px] max-w-[280px] flex-shrink-0 flex-col">
      {/* Column header */}
      <div className={`mb-3 rounded-t-lg ${STAGE_COLORS[stage]} px-3 py-2`}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-white">
            {STAGE_LABELS[stage]}
          </span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium text-white">
            {engagements.length}
          </span>
        </div>
      </div>

      {/* Cards container */}
      <div
        ref={ref}
        className={`flex min-h-[200px] flex-1 flex-col gap-2 rounded-b-lg border border-gray-200 bg-gray-50 p-2 transition-colors ${
          isDropTarget ? "border-blue-400 bg-blue-50" : ""
        }`}
      >
        {engagements.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-gray-200 p-4">
            <span className="text-xs text-gray-400">No engagements</span>
          </div>
        ) : (
          engagements.map((engagement, index) => (
            <KanbanCard
              key={engagement.id}
              engagement={engagement}
              index={index}
              group={stage}
            />
          ))
        )}
      </div>
    </div>
  );
}
