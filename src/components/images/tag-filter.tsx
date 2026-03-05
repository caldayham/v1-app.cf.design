"use client";

import { IMAGE_TAGS, TAG_LABELS, type ImageTag } from "@/types/images";

interface TagFilterProps {
  activeTags: ImageTag[];
  onToggle: (tag: ImageTag) => void;
}

export function TagFilter({ activeTags, onToggle }: TagFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {IMAGE_TAGS.map((tag) => {
        const isActive = activeTags.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            onClick={() => onToggle(tag)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? "bg-gray-900 text-white"
                : "border border-gray-300 bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {TAG_LABELS[tag]}
          </button>
        );
      })}
      {activeTags.length > 0 && (
        <button
          type="button"
          onClick={() => activeTags.forEach(onToggle)}
          className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-gray-600"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
