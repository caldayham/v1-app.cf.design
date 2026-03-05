"use client";

import {
  Type,
  AlignLeft,
  ImageIcon,
  Quote,
  Columns2,
  Eye,
  Check,
  Loader2,
  Circle,
} from "lucide-react";
import Link from "next/link";
import type { BlockType } from "@/types/case-studies";
import { BLOCK_TYPE_LABELS } from "@/types/case-studies";
import { PublishButton } from "./publish-button";

interface EditorToolbarProps {
  onAddBlock: (type: BlockType) => void;
  saveStatus: "saved" | "saving" | "unsaved";
  caseStudyId: string;
  status: "draft" | "published";
  onSave?: () => Promise<void>;
}

const TOOLBAR_BLOCKS: { type: BlockType; icon: React.ReactNode }[] = [
  { type: "heading", icon: <Type className="h-4 w-4" /> },
  { type: "body", icon: <AlignLeft className="h-4 w-4" /> },
  { type: "image", icon: <ImageIcon className="h-4 w-4" /> },
  { type: "quote", icon: <Quote className="h-4 w-4" /> },
  { type: "columns", icon: <Columns2 className="h-4 w-4" /> },
];

function SaveIndicator({ status }: { status: "saved" | "saving" | "unsaved" }) {
  switch (status) {
    case "saved":
      return (
        <span className="flex items-center gap-1 text-sm text-green-600">
          <Check className="h-3.5 w-3.5" />
          Saved
        </span>
      );
    case "saving":
      return (
        <span className="flex items-center gap-1 text-sm text-gray-500">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Saving...
        </span>
      );
    case "unsaved":
      return (
        <span className="flex items-center gap-1 text-sm text-amber-600">
          <Circle className="h-2 w-2 fill-current" />
          Unsaved
        </span>
      );
  }
}

export function EditorToolbar({
  onAddBlock,
  saveStatus,
  caseStudyId,
  status,
  onSave,
}: EditorToolbarProps) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-4 py-2">
      {/* Block type buttons */}
      <div className="flex items-center gap-1">
        {TOOLBAR_BLOCKS.map(({ type, icon }) => (
          <button
            key={type}
            type="button"
            onClick={() => onAddBlock(type)}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            {icon}
            <span className="hidden sm:inline">{BLOCK_TYPE_LABELS[type]}</span>
          </button>
        ))}
      </div>

      {/* Right side: save status + publish + preview */}
      <div className="flex items-center gap-3">
        <SaveIndicator status={saveStatus} />
        <PublishButton
          caseStudyId={caseStudyId}
          status={status}
          onSave={onSave}
        />
        <Link
          href={`/case-studies/${caseStudyId}/preview`}
          className="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
        >
          <Eye className="h-4 w-4" />
          Preview
        </Link>
      </div>
    </div>
  );
}
