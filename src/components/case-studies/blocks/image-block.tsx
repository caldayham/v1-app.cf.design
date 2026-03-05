"use client";

import { useRef, useCallback } from "react";
import { Camera } from "lucide-react";
import type { ImageBlock as ImageBlockType } from "@/types/case-studies";

interface ImageBlockProps {
  block: ImageBlockType;
  onChange: (block: ImageBlockType) => void;
  onPickImage: () => void;
  supabaseUrl: string;
}

export function ImageBlock({
  block,
  onChange,
  onPickImage,
  supabaseUrl,
}: ImageBlockProps) {
  const captionRef = useRef<HTMLInputElement>(null);

  const handleCaptionBlur = useCallback(() => {
    const caption = captionRef.current?.value ?? "";
    if (caption !== block.content.caption) {
      onChange({
        ...block,
        content: { ...block.content, caption },
      });
    }
  }, [block, onChange]);

  // Empty state — no image selected
  if (!block.content.imageId) {
    return (
      <button
        type="button"
        onClick={onPickImage}
        className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-12 text-gray-400 transition-colors hover:border-gray-400 hover:bg-gray-100 hover:text-gray-500"
      >
        <Camera className="h-6 w-6" />
        <span className="text-sm font-medium">Click to add image</span>
      </button>
    );
  }

  // Image populated
  const imageUrl = `${supabaseUrl}/storage/v1/object/public/engagement-images/${block.content.storagePath}`;

  return (
    <figure className="space-y-2">
      <button
        type="button"
        onClick={onPickImage}
        className="group/img relative block w-full overflow-hidden rounded-lg"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={block.content.caption || "Case study image"}
          loading="lazy"
          className="h-auto w-full rounded-lg object-cover transition-opacity group-hover/img:opacity-90"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover/img:bg-black/10">
          <span className="rounded-md bg-white/90 px-3 py-1.5 text-sm font-medium text-gray-700 opacity-0 shadow-sm transition-opacity group-hover/img:opacity-100">
            Change image
          </span>
        </div>
      </button>
      <input
        ref={captionRef}
        type="text"
        defaultValue={block.content.caption}
        onBlur={handleCaptionBlur}
        placeholder="Add a caption..."
        className="w-full text-center text-sm text-gray-500 outline-none placeholder:text-gray-300"
      />
    </figure>
  );
}
