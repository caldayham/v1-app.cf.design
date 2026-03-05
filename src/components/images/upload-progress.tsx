"use client";

import { CheckCircle2, AlertCircle, Loader2, RotateCcw, Circle } from "lucide-react";
import type { UploadItem } from "@/types/images";

interface UploadProgressProps {
  items: UploadItem[];
  onRetry: (id: string) => void;
}

function truncate(str: string, max: number) {
  return str.length > max ? str.slice(0, max - 3) + "..." : str;
}

function StatusIcon({ status }: { status: UploadItem["status"] }) {
  switch (status) {
    case "pending":
      return <Circle className="h-4 w-4 text-gray-300" />;
    case "resizing":
      return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
    case "uploading":
      return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
    case "complete":
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case "failed":
      return <AlertCircle className="h-4 w-4 text-red-500" />;
  }
}

function statusLabel(status: UploadItem["status"]) {
  switch (status) {
    case "pending":
      return "Waiting...";
    case "resizing":
      return "Resizing...";
    case "uploading":
      return "Uploading...";
    case "complete":
      return "Complete";
    case "failed":
      return "Failed";
  }
}

export function UploadProgress({ items, onRetry }: UploadProgressProps) {
  const completeCount = items.filter((i) => i.status === "complete").length;
  const failedCount = items.filter((i) => i.status === "failed").length;

  return (
    <div className="space-y-2">
      <div className="max-h-60 space-y-1 overflow-y-auto">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-md px-2 py-1.5 text-sm"
          >
            <StatusIcon status={item.status} />
            <span className="min-w-0 flex-1 truncate text-gray-700">
              {truncate(item.file.name, 30)}
            </span>
            <span className="text-xs text-gray-400">
              {statusLabel(item.status)}
            </span>
            {item.status === "failed" && (
              <button
                type="button"
                onClick={() => onRetry(item.id)}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                title="Retry upload"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="border-t pt-2 text-xs text-gray-500">
        {completeCount} of {items.length} complete
        {failedCount > 0 && (
          <span className="text-red-500"> ({failedCount} failed)</span>
        )}
      </div>
    </div>
  );
}
