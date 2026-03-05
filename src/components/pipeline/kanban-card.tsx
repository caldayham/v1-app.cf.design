"use client";

import { useSortable } from "@dnd-kit/react/sortable";
import { useRouter } from "next/navigation";
import type { EngagementWithContact } from "@/types/pipeline";

interface KanbanCardProps {
  engagement: EngagementWithContact;
  index: number;
  group: string;
}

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

export function KanbanCard({ engagement, index, group }: KanbanCardProps) {
  const router = useRouter();
  const { ref, isDragging } = useSortable({
    id: engagement.id,
    index,
    group,
    data: { stage: engagement.stage },
  });

  const days = getDaysInStage(engagement.updated_at);
  const contact = engagement.contacts?.[0];

  return (
    <div
      ref={ref}
      onClick={(e) => {
        // Only navigate if not dragging
        if (!isDragging) {
          router.push(`/pipeline/${engagement.id}`);
        }
      }}
      className={`cursor-grab rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:shadow-md active:cursor-grabbing ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="mb-1 font-medium text-gray-900">
        {engagement.client_name}
      </div>

      <div className="mb-2 text-xs text-gray-500">
        {engagement.project_type ?? "No project type"}
      </div>

      <div className="flex items-center justify-between">
        <span
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getStalenessClasses(days)}`}
        >
          {days}d
        </span>
        {contact && (
          <span className="truncate text-xs text-gray-400">
            {contact.name}
          </span>
        )}
      </div>
    </div>
  );
}
