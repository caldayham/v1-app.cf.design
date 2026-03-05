"use client";

import { useTransition } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateEngagementStage } from "@/app/(dashboard)/pipeline/actions";
import { PIPELINE_STAGES, STAGE_LABELS } from "@/types/pipeline";
import type { EngagementStage } from "@/types/database";

interface StageSelectorProps {
  engagementId: string;
  currentStage: EngagementStage;
}

export function StageSelector({
  engagementId,
  currentStage,
}: StageSelectorProps) {
  const [isPending, startTransition] = useTransition();

  function handleChange(value: string) {
    const newStage = value as EngagementStage;
    if (newStage === currentStage) return;

    startTransition(async () => {
      await updateEngagementStage(engagementId, newStage, currentStage);
    });
  }

  return (
    <div className="space-y-1">
      <label className="text-xs font-medium uppercase tracking-wide text-gray-500">
        Stage
      </label>
      <Select
        value={currentStage}
        onValueChange={handleChange}
        disabled={isPending}
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PIPELINE_STAGES.map((stage) => (
            <SelectItem key={stage} value={stage}>
              {STAGE_LABELS[stage]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isPending && (
        <p className="text-xs text-gray-400">Updating...</p>
      )}
    </div>
  );
}
