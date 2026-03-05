"use client";

import { useState, useRef, useEffect } from "react";
import { useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, MoreVertical, Trash2, Copy, ArrowRightLeft } from "lucide-react";
import type { Block, BlockType } from "@/types/case-studies";
import { BLOCK_TYPE_LABELS } from "@/types/case-studies";

interface BlockWrapperProps {
  block: Block;
  index: number;
  children: React.ReactNode;
  onDelete: () => void;
  onDuplicate: () => void;
  onChangeType: (newType: BlockType) => void;
}

const ALL_BLOCK_TYPES: BlockType[] = [
  "heading",
  "body",
  "image",
  "quote",
  "columns",
];

export function BlockWrapper({
  block,
  index,
  children,
  onDelete,
  onDuplicate,
  onChangeType,
}: BlockWrapperProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const { ref, handleRef, isDragSource } = useSortable({
    id: block.id,
    index,
  });

  useEffect(() => {
    if (!menuOpen) {
      setTypeMenuOpen(false);
      return;
    }
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setTypeMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <div
      ref={ref}
      className={`group relative flex gap-1 rounded-lg transition-colors hover:bg-gray-50 ${
        isDragSource ? "opacity-40" : ""
      }`}
    >
      {/* Left controls: drag handle + menu */}
      <div className="flex flex-shrink-0 flex-col items-center gap-0.5 pt-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          ref={handleRef}
          type="button"
          className="cursor-grab rounded p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600 active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
            aria-label="Block options"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute left-0 top-full z-20 mt-1 min-w-[160px] rounded-md border bg-white py-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  onDelete();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  onDuplicate();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-gray-100"
              >
                <Copy className="h-3.5 w-3.5" />
                Duplicate
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setTypeMenuOpen(!typeMenuOpen)}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-gray-100"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  Change type
                </button>
                {typeMenuOpen && (
                  <div className="absolute left-full top-0 ml-1 min-w-[140px] rounded-md border bg-white py-1 shadow-lg">
                    {ALL_BLOCK_TYPES.filter((t) => t !== block.type).map(
                      (type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            onChangeType(type);
                            setMenuOpen(false);
                          }}
                          className="block w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100"
                        >
                          {BLOCK_TYPE_LABELS[type]}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Block content */}
      <div className="min-w-0 flex-1 py-1">{children}</div>
    </div>
  );
}
