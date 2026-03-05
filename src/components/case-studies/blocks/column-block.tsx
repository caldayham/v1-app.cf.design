"use client";

import { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import type {
  ColumnBlock as ColumnBlockType,
  ColumnChildBlock,
  BlockType,
  Block,
} from "@/types/case-studies";
import { createBlock, BLOCK_TYPE_LABELS } from "@/types/case-studies";

interface ColumnBlockProps {
  block: ColumnBlockType;
  onChange: (block: ColumnBlockType) => void;
  onPickImage: (columnSide: "left" | "right") => void;
  supabaseUrl: string;
  renderBlock: (
    block: ColumnChildBlock,
    onChange: (b: ColumnChildBlock) => void,
    onPickImage: () => void
  ) => React.ReactNode;
}

const COLUMN_CHILD_TYPES: BlockType[] = ["heading", "body", "image", "quote"];

export function ColumnBlock({
  block,
  onChange,
  onPickImage,
  supabaseUrl,
  renderBlock,
}: ColumnBlockProps) {
  const [addMenuSide, setAddMenuSide] = useState<"left" | "right" | null>(
    null
  );

  const handleColumnBlockChange = useCallback(
    (side: "left" | "right", index: number, updated: ColumnChildBlock) => {
      const column = [...block.content[side]];
      column[index] = updated;
      onChange({
        ...block,
        content: { ...block.content, [side]: column },
      });
    },
    [block, onChange]
  );

  const handleAddBlock = useCallback(
    (side: "left" | "right", type: BlockType) => {
      const newBlock = createBlock(type) as ColumnChildBlock;
      const column = [...block.content[side], newBlock];
      onChange({
        ...block,
        content: { ...block.content, [side]: column },
      });
      setAddMenuSide(null);
    },
    [block, onChange]
  );

  const renderColumn = (side: "left" | "right") => {
    const blocks = block.content[side];
    return (
      <div className="min-h-[4rem] space-y-2 rounded-md border border-dashed border-gray-200 p-2">
        {blocks.length === 0 && (
          <p className="py-4 text-center text-sm text-gray-300">
            Empty column
          </p>
        )}
        {blocks.map((childBlock, index) => (
          <div key={childBlock.id} className="relative">
            {renderBlock(
              childBlock,
              (updated) => handleColumnBlockChange(side, index, updated),
              () => onPickImage(side)
            )}
          </div>
        ))}
        <div className="relative flex justify-center">
          <button
            type="button"
            onClick={() =>
              setAddMenuSide(addMenuSide === side ? null : side)
            }
            className="flex h-6 w-6 items-center justify-center rounded-full border border-gray-300 text-gray-400 transition-colors hover:border-gray-400 hover:text-gray-500"
          >
            <Plus className="h-3 w-3" />
          </button>
          {addMenuSide === side && (
            <div className="absolute top-full z-10 mt-1 rounded-md border bg-white py-1 shadow-md">
              {COLUMN_CHILD_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleAddBlock(side, type)}
                  className="block w-full whitespace-nowrap px-3 py-1.5 text-left text-sm hover:bg-gray-100"
                >
                  {BLOCK_TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-2 gap-4">
      {renderColumn("left")}
      {renderColumn("right")}
    </div>
  );
}
