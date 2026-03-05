"use client";

import { useCallback } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { BlockWrapper } from "./block-wrapper";
import { BlockAddButton } from "./block-add-button";
import { HeadingBlock } from "./blocks/heading-block";
import { BodyBlock } from "./blocks/body-block";
import { ImageBlock } from "./blocks/image-block";
import { QuoteBlock } from "./blocks/quote-block";
import { ColumnBlock } from "./blocks/column-block";
import { createBlock } from "@/types/case-studies";
import type {
  Block,
  BlockType,
  ColumnChildBlock,
  HeadingBlock as HeadingBlockType,
  BodyBlock as BodyBlockType,
  ImageBlock as ImageBlockType,
  QuoteBlock as QuoteBlockType,
  ColumnBlock as ColumnBlockType,
} from "@/types/case-studies";

interface BlockListProps {
  blocks: Block[];
  onBlocksChange: (blocks: Block[]) => void;
  onPickImage: (
    blockId: string,
    columnSide?: "left" | "right"
  ) => void;
  supabaseUrl: string;
}

export function BlockList({
  blocks,
  onBlocksChange,
  onPickImage,
  supabaseUrl,
}: BlockListProps) {
  // Handle drag end for reordering
  const handleDragEnd = useCallback(
    (event: {
      operation: {
        source: { id: unknown; data?: unknown } | null;
        target: { id: unknown; data?: unknown } | null;
      };
      canceled: boolean;
    }) => {
      const { source } = event.operation;
      if (source && isSortable(source as Parameters<typeof isSortable>[0])) {
        const sortableSource = source as Parameters<typeof isSortable>[0] & {
          sortable: { index: number; initialIndex: number };
        };
        const { index, initialIndex } = sortableSource.sortable;
        if (index !== initialIndex) {
          const newBlocks = [...blocks];
          const [moved] = newBlocks.splice(initialIndex, 1);
          newBlocks.splice(index, 0, moved);
          onBlocksChange(newBlocks);
        }
      }
    },
    [blocks, onBlocksChange]
  );

  // Update a specific block
  const handleBlockChange = useCallback(
    (index: number, updated: Block) => {
      const newBlocks = [...blocks];
      newBlocks[index] = updated;
      onBlocksChange(newBlocks);
    },
    [blocks, onBlocksChange]
  );

  // Delete a block
  const handleDelete = useCallback(
    (index: number) => {
      onBlocksChange(blocks.filter((_, i) => i !== index));
    },
    [blocks, onBlocksChange]
  );

  // Duplicate a block
  const handleDuplicate = useCallback(
    (index: number) => {
      const newBlocks = [...blocks];
      const original = blocks[index];
      const duplicate = {
        ...JSON.parse(JSON.stringify(original)),
        id: crypto.randomUUID(),
      };
      newBlocks.splice(index + 1, 0, duplicate);
      onBlocksChange(newBlocks);
    },
    [blocks, onBlocksChange]
  );

  // Change block type (preserve text when possible)
  const handleChangeType = useCallback(
    (index: number, newType: BlockType) => {
      const newBlock = createBlock(newType);
      onBlocksChange(
        blocks.map((b, i) => (i === index ? { ...newBlock, id: b.id } : b))
      );
    },
    [blocks, onBlocksChange]
  );

  // Insert a new block at a specific position
  const handleInsertBlock = useCallback(
    (position: number, type: BlockType) => {
      const newBlock = createBlock(type);
      const newBlocks = [...blocks];
      newBlocks.splice(position, 0, newBlock);
      onBlocksChange(newBlocks);
    },
    [blocks, onBlocksChange]
  );

  // Render a column child block (used by ColumnBlock's renderBlock prop)
  const renderColumnChild = useCallback(
    (
      childBlock: ColumnChildBlock,
      onChildChange: (b: ColumnChildBlock) => void,
      onChildPickImage: () => void
    ) => {
      return renderBlockContent(
        childBlock,
        onChildChange as (b: Block) => void,
        onChildPickImage
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [supabaseUrl]
  );

  // Render the appropriate component for a block type
  function renderBlockContent(
    block: Block,
    onChange: (b: Block) => void,
    blockPickImage: () => void
  ) {
    switch (block.type) {
      case "heading":
        return (
          <HeadingBlock
            block={block}
            onChange={onChange as (b: HeadingBlockType) => void}
          />
        );
      case "body":
        return (
          <BodyBlock
            block={block}
            onChange={onChange as (b: BodyBlockType) => void}
          />
        );
      case "image":
        return (
          <ImageBlock
            block={block}
            onChange={onChange as (b: ImageBlockType) => void}
            onPickImage={blockPickImage}
            supabaseUrl={supabaseUrl}
          />
        );
      case "quote":
        return (
          <QuoteBlock
            block={block}
            onChange={onChange as (b: QuoteBlockType) => void}
          />
        );
      case "columns":
        return (
          <ColumnBlock
            block={block}
            onChange={onChange as (b: ColumnBlockType) => void}
            onPickImage={(side) => onPickImage(block.id, side)}
            supabaseUrl={supabaseUrl}
            renderBlock={renderColumnChild}
          />
        );
    }
  }

  return (
    <DragDropProvider onDragEnd={handleDragEnd}>
      <div className="space-y-0">
        <BlockAddButton onAdd={(type) => handleInsertBlock(0, type)} />
        {blocks.map((block, index) => (
          <div key={block.id}>
            <BlockWrapper
              block={block}
              index={index}
              onDelete={() => handleDelete(index)}
              onDuplicate={() => handleDuplicate(index)}
              onChangeType={(type) => handleChangeType(index, type)}
            >
              {renderBlockContent(
                block,
                (updated) => handleBlockChange(index, updated),
                () => onPickImage(block.id)
              )}
            </BlockWrapper>
            <BlockAddButton
              onAdd={(type) => handleInsertBlock(index + 1, type)}
            />
          </div>
        ))}
      </div>
    </DragDropProvider>
  );
}
