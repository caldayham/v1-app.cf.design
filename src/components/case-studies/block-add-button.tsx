"use client";

import { useState, useRef, useEffect } from "react";
import {
  Plus,
  Type,
  AlignLeft,
  ImageIcon,
  Quote,
  Columns2,
} from "lucide-react";
import type { BlockType } from "@/types/case-studies";
import { BLOCK_TYPE_LABELS } from "@/types/case-studies";

interface BlockAddButtonProps {
  onAdd: (type: BlockType) => void;
}

const BLOCK_OPTIONS: { type: BlockType; icon: React.ReactNode }[] = [
  { type: "heading", icon: <Type className="h-4 w-4" /> },
  { type: "body", icon: <AlignLeft className="h-4 w-4" /> },
  { type: "image", icon: <ImageIcon className="h-4 w-4" /> },
  { type: "quote", icon: <Quote className="h-4 w-4" /> },
  { type: "columns", icon: <Columns2 className="h-4 w-4" /> },
];

export function BlockAddButton({ onAdd }: BlockAddButtonProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="group relative flex items-center justify-center py-1">
      <div className="h-px w-full bg-transparent transition-colors group-hover:bg-gray-200" />
      <div className="absolute" ref={menuRef}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-400 opacity-0 transition-all hover:border-blue-400 hover:text-blue-500 group-hover:opacity-100"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        {open && (
          <div className="absolute left-1/2 top-full z-20 mt-1 -translate-x-1/2 rounded-md border bg-white py-1 shadow-lg">
            {BLOCK_OPTIONS.map(({ type, icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  onAdd(type);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 whitespace-nowrap px-3 py-1.5 text-left text-sm hover:bg-gray-100"
              >
                {icon}
                {BLOCK_TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
