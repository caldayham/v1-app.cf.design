"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { StageSelector } from "./stage-selector";
import { ActivityTimeline } from "./activity-timeline";
import { ContactEditor } from "./contact-editor";
import { NoteInput } from "./note-input";
import { EngagementImagesSection } from "@/components/images/engagement-images-section";
import { EngagementFinancialsSection } from "@/components/financials/engagement-financials-section";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { STAGE_LABELS } from "@/types/pipeline";
import type { EngagementWithContact, TimelineEvent } from "@/types/pipeline";
import type { EngagementStage } from "@/types/database";
import type { EngagementImage } from "@/types/images";
import type { Transaction, PLSummary } from "@/types/financials";

interface EngagementDetailProps {
  engagement: EngagementWithContact;
  events: TimelineEvent[];
  images: EngagementImage[];
  imageCount: number;
  transactions: Transaction[];
  financials: PLSummary;
  userRole: string;
}

export function EngagementDetail({
  engagement,
  events,
  images,
  imageCount,
  transactions,
  financials,
  userRole,
}: EngagementDetailProps) {
  const isMobile = useIsMobile();
  const [historyOpen, setHistoryOpen] = useState(false);
  const contact = engagement.contacts?.[0];

  // Extract stage change events for sidebar history
  const stageChanges = events
    .filter((e) => e.type === "stage_change")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Left sidebar — full-width on mobile, fixed-width on desktop */}
      <div className="w-full lg:w-80 lg:flex-shrink-0 space-y-6">
        {/* Client info card */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            {engagement.client_name}
          </h2>
          {engagement.project_type && (
            <p className="mb-4 text-sm text-gray-500">
              {engagement.project_type}
            </p>
          )}

          {contact ? (
            <ContactEditor
              contact={contact}
              engagementId={engagement.id}
            />
          ) : (
            <p className="text-sm text-gray-400">No contact info</p>
          )}
        </div>

        {/* Stage selector */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <StageSelector
            engagementId={engagement.id}
            currentStage={engagement.stage}
          />
        </div>

        {/* Stage history — collapsible on mobile */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <button
            className="flex w-full items-center justify-between lg:pointer-events-none"
            onClick={() => setHistoryOpen(!historyOpen)}
          >
            <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500">
              Stage History
            </h3>
            <ChevronDown
              className={`h-4 w-4 text-gray-400 transition-transform lg:hidden ${
                historyOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          <div
            className={`${
              !historyOpen && isMobile ? "hidden" : ""
            } mt-3 space-y-0`}
          >
            {stageChanges.map((change, idx) => {
              const meta = change.metadata as {
                new_stage?: string;
              } | null;
              const stageLabel = meta?.new_stage
                ? STAGE_LABELS[meta.new_stage as EngagementStage] ??
                  meta.new_stage
                : "Unknown";
              const date = new Date(change.created_at);

              return (
                <div key={change.id} className="flex items-start gap-3">
                  {/* Vertical line connector */}
                  <div className="flex flex-col items-center">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    {idx < stageChanges.length - 1 && (
                      <div className="h-6 w-px bg-gray-200" />
                    )}
                  </div>
                  <div className="-mt-0.5">
                    <p className="text-sm font-medium text-gray-700">
                      {stageLabel}
                    </p>
                    <p className="text-xs text-gray-400">
                      {date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
            {/* Created entry */}
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div className="h-2 w-2 rounded-full bg-gray-300" />
              </div>
              <div className="-mt-0.5">
                <p className="text-sm font-medium text-gray-500">Created</p>
                <p className="text-xs text-gray-400">
                  {new Date(engagement.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main area — with bottom padding for sticky note bar on mobile */}
      <div className="min-w-0 flex-1">
        <div className="space-y-6 pb-24 lg:pb-0">
          <NoteInput engagementId={engagement.id} />
          <EngagementImagesSection
            engagementId={engagement.id}
            images={images}
            imageCount={imageCount}
          />
          <EngagementFinancialsSection
            engagementId={engagement.id}
            transactions={transactions}
            financials={financials}
            userRole={userRole}
          />
          <ActivityTimeline events={events} />
        </div>
      </div>
    </div>
  );
}
