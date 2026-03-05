"use client";

import { useState, useRef, useCallback } from "react";
import { ChevronDown } from "lucide-react";
import type { HeadingBlock as HeadingBlockType } from "@/types/case-studies";

interface HeadingBlockProps {
  block: HeadingBlockType;
  onChange: (block: HeadingBlockType) => void;
}

const HEADING_STYLES = {
  1: "text-3xl font-bold",
  2: "text-2xl font-semibold",
  3: "text-xl font-medium",
} as const;

const LEVEL_LABELS = {
  1: "H1",
  2: "H2",
  3: "H3",
} as const;

export function HeadingBlock({ block, onChange }: HeadingBlockProps) {
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleBlur = useCallback(() => {
    const text = contentRef.current?.textContent ?? "";
    if (text !== block.content.text) {
      onChange({
        ...block,
        content: { ...block.content, text },
      });
    }
  }, [block, onChange]);

  const handleLevelChange = useCallback(
    (level: 1 | 2 | 3) => {
      onChange({
        ...block,
        content: { ...block.content, level },
      });
      setShowLevelPicker(false);
    },
    [block, onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        contentRef.current?.blur();
      }
    },
    []
  );

  return (
    <div className="group/heading relative">
      <div className="mb-1 flex items-center gap-1">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLevelPicker(!showLevelPicker)}
            className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground opacity-0 transition-opacity hover:bg-gray-100 group-focus-within/heading:opacity-100 group-hover/heading:opacity-100"
          >
            {LEVEL_LABELS[block.content.level]}
            <ChevronDown className="h-3 w-3" />
          </button>
          {showLevelPicker && (
            <div className="absolute left-0 top-full z-10 mt-1 rounded-md border bg-white py-1 shadow-md">
              {([1, 2, 3] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => handleLevelChange(level)}
                  className={`block w-full px-3 py-1 text-left text-sm hover:bg-gray-100 ${
                    block.content.level === level
                      ? "font-semibold text-blue-600"
                      : ""
                  }`}
                >
                  {LEVEL_LABELS[level]} —{" "}
                  {level === 1 ? "Large" : level === 2 ? "Medium" : "Small"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div
        ref={contentRef}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        data-placeholder="Add a heading..."
        className={`${HEADING_STYLES[block.content.level]} outline-none empty:before:text-gray-300 empty:before:content-[attr(data-placeholder)]`}
      >
        {block.content.text}
      </div>
    </div>
  );
}
