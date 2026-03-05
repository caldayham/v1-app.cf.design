export const IMAGE_TAGS = [
  "before",
  "during",
  "after",
  "detail",
  "overview",
  "diagram",
  "client-facing",
] as const;

export type ImageTag = (typeof IMAGE_TAGS)[number];

export const TAG_LABELS: Record<ImageTag, string> = {
  before: "Before",
  during: "During",
  after: "After",
  detail: "Detail",
  overview: "Overview",
  diagram: "Diagram",
  "client-facing": "Client-Facing",
};

export interface EngagementImage {
  id: string;
  engagement_id: string;
  storage_path: string;
  filename: string;
  tags: ImageTag[];
  uploaded_by: string;
  taken_at: string | null;
  created_at: string;
}

export type UploadStatus =
  | "pending"
  | "resizing"
  | "uploading"
  | "complete"
  | "failed";

export interface UploadItem {
  file: File;
  id: string;
  status: UploadStatus;
  error?: string;
}
