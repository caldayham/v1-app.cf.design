"use client";

import { useState, useCallback, useRef } from "react";
import imageCompression from "browser-image-compression";
import exifr from "exifr";

async function extractExifDate(file: File): Promise<string | null> {
  try {
    const exif = await exifr.parse(file, ["DateTimeOriginal"]);
    if (exif?.DateTimeOriginal instanceof Date) {
      return exif.DateTimeOriginal.toISOString();
    }
  } catch {
    // Non-fatal: image has no EXIF or EXIF is malformed (screenshots, PNGs, diagrams)
  }
  return null;
}
import { Upload, Camera, ImageIcon } from "lucide-react";
import { TagSelector } from "./tag-selector";
import { UploadProgress } from "./upload-progress";
import { uploadImageToStorage } from "@/lib/images/storage";
import { insertImageRecords } from "@/lib/images/actions";
import { useIsMobile } from "@/hooks/use-is-mobile";
import type { ImageTag, UploadItem, UploadStatus } from "@/types/images";
import { Button } from "@/components/ui/button";

interface UploadZoneProps {
  engagementId: string;
  onUploadComplete?: () => void;
}

export function UploadZone({ engagementId, onUploadComplete }: UploadZoneProps) {
  const isMobile = useIsMobile();
  const [items, setItems] = useState<UploadItem[]>([]);
  const [selectedTags, setSelectedTags] = useState<ImageTag[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const updateItemStatus = useCallback(
    (id: string, status: UploadStatus, error?: string) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status, error } : item
        )
      );
    },
    []
  );

  const addFiles = useCallback((files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    const newItems: UploadItem[] = imageFiles.map((file) => ({
      file,
      id: crypto.randomUUID(),
      status: "pending" as const,
    }));
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  const processFile = useCallback(
    async (
      item: UploadItem
    ): Promise<{ path: string; filename: string; takenAt: string | null } | null> => {
      // Extract EXIF from original file BEFORE compression (compression strips EXIF)
      const takenAt = await extractExifDate(item.file);
      updateItemStatus(item.id, "resizing");
      try {
        const resized = await imageCompression(item.file, {
          maxWidthOrHeight: 2048,
          useWebWorker: true,
          initialQuality: 0.85,
        });
        updateItemStatus(item.id, "uploading");
        const path = await uploadImageToStorage(resized, engagementId);
        updateItemStatus(item.id, "complete");
        return { path, filename: item.file.name, takenAt };
      } catch (err) {
        updateItemStatus(
          item.id,
          "failed",
          err instanceof Error ? err.message : "Upload failed"
        );
        return null;
      }
    },
    [engagementId, updateItemStatus]
  );

  const handleUpload = useCallback(async () => {
    const pendingItems = items.filter((i) => i.status === "pending");
    if (pendingItems.length === 0) return;

    setIsUploading(true);

    // Queue-based pool with 3 concurrent workers
    const queue = [...pendingItems];
    const results: ({ path: string; filename: string; takenAt: string | null } | null)[] = [];

    async function worker() {
      while (queue.length > 0) {
        const item = queue.shift()!;
        const result = await processFile(item);
        results.push(result);
      }
    }

    await Promise.all(
      Array.from({ length: Math.min(3, pendingItems.length) }, () => worker())
    );

    // Insert records for successful uploads
    const successful = results.filter(
      (r): r is { path: string; filename: string; takenAt: string | null } => r !== null
    );
    if (successful.length > 0) {
      try {
        await insertImageRecords(
          engagementId,
          successful.map((s) => ({
            storage_path: s.path,
            filename: s.filename,
            tags: selectedTags,
            taken_at: s.takenAt,
          }))
        );
      } catch {
        // DB insert failed — files are uploaded but records not saved
        // This is a partial failure state; user can retry
      }
    }

    setIsUploading(false);
    onUploadComplete?.();
  }, [items, processFile, engagementId, selectedTags, onUploadComplete]);

  const handleRetry = useCallback(
    async (id: string) => {
      const item = items.find((i) => i.id === id);
      if (!item) return;

      updateItemStatus(id, "pending");
      const result = await processFile(item);
      if (result) {
        try {
          await insertImageRecords(engagementId, [
            {
              storage_path: result.path,
              filename: result.filename,
              tags: selectedTags,
              taken_at: result.takenAt,
            },
          ]);
          onUploadComplete?.();
        } catch {
          // Retry DB insert failed
        }
      }
    },
    [items, processFile, engagementId, selectedTags, updateItemStatus, onUploadComplete]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
      if (e.dataTransfer.files.length > 0) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        addFiles(e.target.files);
        // Reset input so same files can be re-selected
        e.target.value = "";
      }
    },
    [addFiles]
  );

  const pendingCount = items.filter((i) => i.status === "pending").length;

  return (
    <div className="space-y-4">
      {/* Mobile: camera + library buttons; Desktop: drag-and-drop zone */}
      {isMobile ? (
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex min-h-[56px] flex-1 flex-col gap-1"
            onClick={() => cameraRef.current?.click()}
          >
            <Camera className="h-5 w-5" />
            <span className="text-xs">Take Photo</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="flex min-h-[56px] flex-1 flex-col gap-1"
            onClick={() => inputRef.current?.click()}
          >
            <ImageIcon className="h-5 w-5" />
            <span className="text-xs">Choose Photos</span>
          </Button>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
            isDragActive
              ? "border-blue-500 bg-blue-50"
              : "border-gray-300 bg-gray-50 hover:border-gray-400"
          }`}
          onClick={() => inputRef.current?.click()}
        >
          <Upload
            className={`mb-3 h-8 w-8 ${
              isDragActive ? "text-blue-500" : "text-gray-400"
            }`}
          />
          <p className="mb-1 text-sm font-medium text-gray-600">
            Drag photos here or
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            Browse files
          </Button>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleInputChange}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleInputChange}
      />

      {/* Tag selection */}
      <TagSelector
        selected={selectedTags}
        onChange={setSelectedTags}
        label="Tags (optional)"
      />

      {/* Upload progress */}
      {items.length > 0 && (
        <UploadProgress items={items} onRetry={handleRetry} />
      )}

      {/* Upload button */}
      {pendingCount > 0 && (
        <Button
          onClick={handleUpload}
          disabled={isUploading}
          className="min-h-[48px] w-full"
        >
          {isUploading
            ? "Uploading..."
            : `Upload ${pendingCount} photo${pendingCount !== 1 ? "s" : ""}`}
        </Button>
      )}
    </div>
  );
}
