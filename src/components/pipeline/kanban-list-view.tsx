"use client";

import { useState, useOptimistic, startTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateEngagementStage } from "@/app/(dashboard)/pipeline/actions";
import {
  PIPELINE_STAGES,
  STAGE_LABELS,
  type EngagementWithContact,
} from "@/types/pipeline";
import type { EngagementStage } from "@/types/database";

const STAGE_COLORS: Record<EngagementStage, string> = {
  interest: "bg-blue-500",
  consultation: "bg-purple-500",
  design: "bg-indigo-500",
  build: "bg-amber-500",
  publication: "bg-emerald-500",
  integration: "bg-teal-500",
};

function getDaysInStage(updatedAt: string): number {
  const now = new Date();
  const updated = new Date(updatedAt);
  return Math.floor(
    (now.getTime() - updated.getTime()) / (1000 * 60 * 60 * 24)
  );
}

function getStalenessClasses(days: number): string {
  if (days > 30) return "text-red-600 bg-red-50";
  if (days > 14) return "text-amber-600 bg-amber-50";
  return "text-gray-600 bg-gray-50";
}

interface KanbanListViewProps {
  engagements: EngagementWithContact[];
  visibleStages: Set<EngagementStage>;
}

export function KanbanListView({
  engagements,
  visibleStages,
}: KanbanListViewProps) {
  const router = useRouter();

  // Track which stage sections are expanded (default: all expanded)
  const [expanded, setExpanded] = useState<Set<EngagementStage>>(
    new Set(PIPELINE_STAGES)
  );

  // Optimistic updates for stage changes
  const [optimisticEngagements, setOptimistic] = useOptimistic(
    engagements,
    (current, update: { id: string; stage: EngagementStage }) =>
      current.map((e) =>
        e.id === update.id
          ? { ...e, stage: update.stage, updated_at: new Date().toISOString() }
          : e
      )
  );

  function toggleSection(stage: EngagementStage) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(stage)) {
        next.delete(stage);
      } else {
        next.add(stage);
      }
      return next;
    });
  }

  async function handleStageChange(
    engagementId: string,
    newStage: EngagementStage,
    oldStage: EngagementStage
  ) {
    if (newStage === oldStage) return;

    startTransition(() => {
      setOptimistic({ id: engagementId, stage: newStage });
    });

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
    <div className="space-y-3">
      {PIPELINE_STAGES.filter((stage) => visibleStages.has(stage)).map(
        (stage) => {
          const stageEngagements = grouped[stage];
          const isExpanded = expanded.has(stage);

          return (
            <div key={stage} className="overflow-hidden rounded-lg border border-gray-200">
              {/* Section header */}
              <button
                onClick={() => toggleSection(stage)}
                className="flex min-h-[48px] w-full items-center justify-between px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-3 w-3 rounded-full ${STAGE_COLORS[stage]}`}
                  />
                  <span className="text-sm font-semibold text-gray-900">
                    {STAGE_LABELS[stage]}
                  </span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                    {stageEngagements.length}
                  </span>
                </div>
                <ChevronDown
                  className={`h-5 w-5 text-gray-400 transition-transform ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Card list */}
              {isExpanded && (
                <div className="border-t border-gray-100 bg-gray-50">
                  {stageEngagements.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-gray-400">
                      No engagements
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {stageEngagements.map((engagement) => {
                        const days = getDaysInStage(engagement.updated_at);
                        const contact = engagement.contacts?.[0];

                        return (
                          <div
                            key={engagement.id}
                            className="flex min-h-[56px] items-center gap-3 px-4 py-3"
                          >
                            {/* Tappable card content */}
                            <div
                              className="min-w-0 flex-1 cursor-pointer"
                              onClick={() =>
                                router.push(`/pipeline/${engagement.id}`)
                              }
                            >
                              <div className="font-medium text-gray-900">
                                {engagement.client_name}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span>
                                  {engagement.project_type ?? "No project type"}
                                </span>
                                {contact && (
                                  <>
                                    <span className="text-gray-300">&middot;</span>
                                    <span className="truncate">{contact.name}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Days in stage badge */}
                            <span
                              className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium ${getStalenessClasses(days)}`}
                            >
                              {days}d
                            </span>

                            {/* Move to select */}
                            <Select
                              value={engagement.stage}
                              onValueChange={(value) =>
                                handleStageChange(
                                  engagement.id,
                                  value as EngagementStage,
                                  engagement.stage
                                )
                              }
                            >
                              <SelectTrigger className="h-9 w-[120px] shrink-0 text-xs">
                                <SelectValue placeholder="Move to..." />
                              </SelectTrigger>
                              <SelectContent>
                                {PIPELINE_STAGES.map((s) => (
                                  <SelectItem key={s} value={s}>
                                    {STAGE_LABELS[s]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        }
      )}
    </div>
  );
}
