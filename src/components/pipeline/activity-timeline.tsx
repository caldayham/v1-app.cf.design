"use client";

import { Pencil, ArrowRight, Camera, DollarSign } from "lucide-react";
import { STAGE_LABELS } from "@/types/pipeline";
import type { TimelineEvent, EventType } from "@/types/pipeline";
import type { EngagementStage } from "@/types/database";

function getDateLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eventDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const diffDays = Math.floor(
    (today.getTime() - eventDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getTimeLabel(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

const EVENT_STYLES: Record<
  EventType,
  { icon: typeof Pencil; bgColor: string; textColor: string }
> = {
  note: { icon: Pencil, bgColor: "bg-blue-50", textColor: "text-blue-500" },
  stage_change: {
    icon: ArrowRight,
    bgColor: "bg-green-50",
    textColor: "text-green-500",
  },
  upload: {
    icon: Camera,
    bgColor: "bg-purple-50",
    textColor: "text-purple-500",
  },
  transaction: {
    icon: DollarSign,
    bgColor: "bg-amber-50",
    textColor: "text-amber-500",
  },
};

function getEventContent(event: TimelineEvent): string {
  switch (event.type) {
    case "stage_change": {
      const meta = event.metadata as {
        old_stage?: string;
        new_stage?: string;
      } | null;
      if (meta?.old_stage && meta?.new_stage) {
        const oldLabel =
          STAGE_LABELS[meta.old_stage as EngagementStage] ?? meta.old_stage;
        const newLabel =
          STAGE_LABELS[meta.new_stage as EngagementStage] ?? meta.new_stage;
        return `Moved from ${oldLabel} to ${newLabel}`;
      }
      return event.content;
    }
    case "transaction": {
      const meta = event.metadata as { amount?: number } | null;
      if (meta?.amount) {
        return `${event.content} — $${meta.amount.toFixed(2)}`;
      }
      return event.content;
    }
    default:
      return event.content;
  }
}

interface ActivityTimelineProps {
  events: TimelineEvent[];
}

export function ActivityTimeline({ events }: ActivityTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-200 py-12">
        <p className="text-sm text-gray-400">No activity yet</p>
      </div>
    );
  }

  // Group events by date
  const grouped = new Map<string, TimelineEvent[]>();
  for (const event of events) {
    const label = getDateLabel(event.created_at);
    const existing = grouped.get(label) ?? [];
    existing.push(event);
    grouped.set(label, existing);
  }

  return (
    <div className="space-y-6">
      {Array.from(grouped.entries()).map(([dateLabel, dateEvents]) => (
        <div key={dateLabel}>
          {/* Date header */}
          <div className="mb-3 flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              {dateLabel}
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Events for this date */}
          <div className="space-y-3">
            {dateEvents.map((event) => {
              const style =
                EVENT_STYLES[event.type] ?? EVENT_STYLES.note;
              const Icon = style.icon;

              return (
                <div key={event.id} className="flex items-start gap-3">
                  <div
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${style.bgColor}`}
                  >
                    <Icon className={`h-4 w-4 ${style.textColor}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-gray-700">
                      {getEventContent(event)}
                    </p>
                  </div>
                  <span className="flex-shrink-0 text-xs text-gray-400">
                    {getTimeLabel(event.created_at)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
