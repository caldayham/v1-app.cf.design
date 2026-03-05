"use client";

import { memo, useState } from "react";
import { Check } from "lucide-react";
import { getThumbnailUrl, getImageUrl } from "@/lib/images/storage";
import { TAG_LABELS, type EngagementImage, type ImageTag } from "@/types/images";

interface ImageThumbnailProps {
  image: EngagementImage;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onClick: () => void;
}

export const ImageThumbnail = memo(function ImageThumbnail({
  image,
  isSelected,
  onSelect,
  onClick,
}: ImageThumbnailProps) {
  const [src, setSrc] = useState(() => getThumbnailUrl(image.storage_path));

  return (
    <div
      className={`group relative aspect-square overflow-hidden rounded-md bg-gray-100 ${
        isSelected ? "ring-2 ring-blue-500 ring-offset-1" : ""
      }`}
    >
      <img
        src={src}
        alt={image.filename}
        loading="lazy"
        className="h-full w-full object-cover object-center"
        onError={() => setSrc(getImageUrl(image.storage_path))}
      />

      {/* Checkbox overlay */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(image.id);
        }}
        className={`absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded border transition-opacity ${
          isSelected
            ? "border-blue-500 bg-blue-500 text-white opacity-100"
            : "border-white bg-white/80 text-transparent opacity-0 group-hover:opacity-100"
        }`}
      >
        <Check className="h-3 w-3" />
      </button>

      {/* Click target for lightbox */}
      <button
        type="button"
        onClick={onClick}
        className="absolute inset-0"
        aria-label={`View ${image.filename}`}
      />

      {/* Tag pills */}
      {image.tags.length > 0 && (
        <div className="absolute bottom-1 left-1 flex flex-wrap gap-0.5">
          {image.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white"
            >
              {TAG_LABELS[tag as ImageTag]}
            </span>
          ))}
          {image.tags.length > 3 && (
            <span className="rounded-full bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white">
              +{image.tags.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  );
});
