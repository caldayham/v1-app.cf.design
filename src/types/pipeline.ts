import type { EngagementStage } from "./database";

export type EventType = "note" | "stage_change" | "upload" | "transaction";

export const PIPELINE_STAGES: EngagementStage[] = [
  "interest",
  "consultation",
  "design",
  "build",
  "publication",
  "integration",
];

export const STAGE_LABELS: Record<EngagementStage, string> = {
  interest: "Interest",
  consultation: "Consultation",
  design: "Design",
  build: "Build",
  publication: "Publication",
  integration: "Integration",
};

export const PROJECT_TYPES = [
  "Kitchen Remodel",
  "Bathroom Remodel",
  "Addition",
  "Full Renovation",
  "New Build",
  "Outdoor/Landscape",
  "Commercial",
] as const;

export interface EngagementWithContact {
  id: string;
  client_name: string;
  project_type: string | null;
  stage: EngagementStage;
  created_by: string;
  created_at: string;
  updated_at: string;
  contacts: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
  }[];
}

export interface TimelineEvent {
  id: string;
  engagement_id: string;
  content: string;
  type: EventType;
  metadata: Record<string, unknown> | null;
  created_by: string;
  created_at: string;
}
