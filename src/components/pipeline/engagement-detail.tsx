"use client";

import { StageSelector } from "./stage-selector";
import { ActivityTimeline } from "./activity-timeline";
import { ContactEditor } from "./contact-editor";
import { NoteInput } from "./note-input";
import { EngagementImagesSection } from "@/components/images/engagement-images-section";
import { EngagementFinancialsSection } from "@/components/financials/engagement-financials-section";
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
  const contact = engagement.contacts?.[0];

  // Extract stage change events for sidebar history
  const stageChanges = events
    .filter((e) => e.type === "stage_change")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  return (
    <div className="flex gap-6">
      {/* Left sidebar */}
      <div className="w-80 flex-shrink-0 space-y-6">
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

        {/* Stage history */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-500">
            Stage History
          </h3>
          <div className="space-y-0">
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

      {/* Main area */}
      <div className="min-w-0 flex-1">
        <div className="space-y-6">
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
