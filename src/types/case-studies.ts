import type { CaseStudyStatus } from "@/types/database";

// Tiptap JSON content type (lightweight representation)
export type JSONContent = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: JSONContent[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

// Block types
export type BlockType = "heading" | "body" | "image" | "quote" | "columns";

export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  heading: "Heading",
  body: "Body Text",
  image: "Image",
  quote: "Quote",
  columns: "Columns",
};

// Individual block interfaces
export interface HeadingBlock {
  id: string;
  type: "heading";
  content: {
    level: 1 | 2 | 3;
    text: string;
  };
}

export interface BodyBlock {
  id: string;
  type: "body";
  content: {
    richText: JSONContent;
  };
}

export interface ImageBlock {
  id: string;
  type: "image";
  content: {
    imageId: string;
    storagePath: string;
    caption: string;
  };
}

export interface QuoteBlock {
  id: string;
  type: "quote";
  content: {
    richText: JSONContent;
  };
}

// Column child blocks (no nesting - columns cannot contain columns)
export type ColumnChildBlock =
  | HeadingBlock
  | BodyBlock
  | ImageBlock
  | QuoteBlock;

export interface ColumnBlock {
  id: string;
  type: "columns";
  content: {
    left: ColumnChildBlock[];
    right: ColumnChildBlock[];
  };
}

// Union of all block types
export type Block =
  | HeadingBlock
  | BodyBlock
  | ImageBlock
  | QuoteBlock
  | ColumnBlock;

// JSONB content schema with versioning
export interface CaseStudyContent {
  version: number;
  blocks: Block[];
}

// Case study database record
export interface CaseStudy {
  id: string;
  engagement_id: string;
  title: string;
  slug: string | null;
  content: CaseStudyContent;
  status: CaseStudyStatus;
  published_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// Case study with joined engagement data
export interface CaseStudyWithEngagement extends CaseStudy {
  engagements: {
    id: string;
    client_name: string;
  };
}

// Factory function to create a new block with default content
export function createBlock(type: BlockType): Block {
  const id = crypto.randomUUID();

  switch (type) {
    case "heading":
      return { id, type: "heading", content: { level: 1, text: "" } };
    case "body":
      return { id, type: "body", content: { richText: {} } };
    case "image":
      return {
        id,
        type: "image",
        content: { imageId: "", storagePath: "", caption: "" },
      };
    case "quote":
      return { id, type: "quote", content: { richText: {} } };
    case "columns":
      return { id, type: "columns", content: { left: [], right: [] } };
  }
}
