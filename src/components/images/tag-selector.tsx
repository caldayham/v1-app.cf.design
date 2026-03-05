"use client";

import { IMAGE_TAGS, TAG_LABELS, type ImageTag } from "@/types/images";

interface TagSelectorProps {
  selected: ImageTag[];
  onChange: (tags: ImageTag[]) => void;
  label?: string;
}

export function TagSelector({ selected, onChange, label }: TagSelectorProps) {
  const toggle = (tag: ImageTag) => {
    if (selected.includes(tag)) {
      onChange(selected.filter((t) => t !== tag));
    } else {
      onChange([...selected, tag]);
    }
  };

  return (
    <div>
      {label && (
        <p className="mb-2 text-sm font-medium text-gray-700">{label}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {IMAGE_TAGS.map((tag) => {
          const isSelected = selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggle(tag)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                isSelected
                  ? "bg-gray-900 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {TAG_LABELS[tag]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
