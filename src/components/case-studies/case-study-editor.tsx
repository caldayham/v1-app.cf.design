"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { EditorToolbar } from "./editor-toolbar";
import { BlockList } from "./block-list";
import { ImagePickerDialog } from "./image-picker-dialog";
import { saveCaseStudyContent, updateCaseStudyTitle } from "@/app/(dashboard)/case-studies/actions";
import { createBlock } from "@/types/case-studies";
import type {
  CaseStudy,
  Block,
  BlockType,
  ImageBlock,
} from "@/types/case-studies";
import type { EngagementImage } from "@/types/images";

interface CaseStudyEditorProps {
  caseStudy: CaseStudy;
  engagementImages: EngagementImage[];
  supabaseUrl: string;
}

export function CaseStudyEditor({
  caseStudy,
  engagementImages,
  supabaseUrl,
}: CaseStudyEditorProps) {
  const [blocks, setBlocks] = useState<Block[]>(caseStudy.content.blocks);
  const [title, setTitle] = useState(caseStudy.title);
  const [status, setStatus] = useState(caseStudy.status);
  const [version, setVersion] = useState(caseStudy.content.version);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">(
    "saved"
  );
  const [imagePickerState, setImagePickerState] = useState<{
    open: boolean;
    targetBlockId: string | null;
    columnSide?: "left" | "right";
  }>({ open: false, targetBlockId: null });

  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;

  // Auto-save with debounce
  const triggerSave = useCallback(
    (updatedBlocks: Block[]) => {
      setSaveStatus("unsaved");

      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
        setSaveStatus("saving");
        try {
          const newVersion = version + 1;
          await saveCaseStudyContent(caseStudy.id, {
            version: newVersion,
            blocks: updatedBlocks,
          });
          setVersion(newVersion);
          setSaveStatus("saved");
        } catch {
          setSaveStatus("unsaved");
        }
      }, 2000);
    },
    [caseStudy.id, version]
  );

  // Immediate save (for publish flow — save before publishing)
  const handleImmediateSave = useCallback(async () => {
    if (saveStatus === "unsaved") {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
      setSaveStatus("saving");
      try {
        const newVersion = version + 1;
        await saveCaseStudyContent(caseStudy.id, {
          version: newVersion,
          blocks: blocksRef.current,
        });
        setVersion(newVersion);
        setSaveStatus("saved");
      } catch {
        setSaveStatus("unsaved");
      }
    }
  }, [caseStudy.id, version, saveStatus]);

  // Handle blocks change
  const handleBlocksChange = useCallback(
    (updatedBlocks: Block[]) => {
      setBlocks(updatedBlocks);
      triggerSave(updatedBlocks);
    },
    [triggerSave]
  );

  // Add block at end from toolbar
  const handleAddBlock = useCallback(
    (type: BlockType) => {
      const newBlock = createBlock(type);
      const updatedBlocks = [...blocksRef.current, newBlock];
      handleBlocksChange(updatedBlocks);
    },
    [handleBlocksChange]
  );

  // Handle image picker
  const handlePickImage = useCallback(
    (blockId: string, columnSide?: "left" | "right") => {
      setImagePickerState({ open: true, targetBlockId: blockId, columnSide });
    },
    []
  );

  // Handle image selection from picker
  const handleImageSelect = useCallback(
    (selectedImages: EngagementImage[]) => {
      const { targetBlockId, columnSide } = imagePickerState;
      if (!targetBlockId) return;

      const newBlocks = [...blocksRef.current];

      if (columnSide) {
        // Adding to a column block
        const colIndex = newBlocks.findIndex((b) => b.id === targetBlockId);
        if (colIndex === -1) return;
        const colBlock = newBlocks[colIndex];
        if (colBlock.type !== "columns") return;

        const imageBlocks: ImageBlock[] = selectedImages.map((img) => ({
          id: crypto.randomUUID(),
          type: "image" as const,
          content: {
            imageId: img.id,
            storagePath: img.storage_path,
            caption: "",
          },
        }));

        newBlocks[colIndex] = {
          ...colBlock,
          content: {
            ...colBlock.content,
            [columnSide]: [
              ...colBlock.content[columnSide],
              ...imageBlocks,
            ],
          },
        };
      } else {
        // Regular image block(s)
        const blockIndex = newBlocks.findIndex(
          (b) => b.id === targetBlockId
        );
        if (blockIndex === -1) return;

        if (selectedImages.length === 1) {
          // Update existing block
          const img = selectedImages[0];
          newBlocks[blockIndex] = {
            ...newBlocks[blockIndex],
            type: "image",
            content: {
              imageId: img.id,
              storagePath: img.storage_path,
              caption:
                newBlocks[blockIndex].type === "image"
                  ? (newBlocks[blockIndex] as ImageBlock).content.caption
                  : "",
            },
          } as ImageBlock;
        } else {
          // Multiple images: replace current + insert additional
          const imageBlocks: ImageBlock[] = selectedImages.map((img) => ({
            id: crypto.randomUUID(),
            type: "image" as const,
            content: {
              imageId: img.id,
              storagePath: img.storage_path,
              caption: "",
            },
          }));
          // Set first image on existing block
          imageBlocks[0].id = newBlocks[blockIndex].id;
          newBlocks.splice(blockIndex, 1, ...imageBlocks);
        }
      }

      handleBlocksChange(newBlocks);
      setImagePickerState({ open: false, targetBlockId: null });
    },
    [imagePickerState, handleBlocksChange]
  );

  // Title change handler
  const handleTitleBlur = useCallback(
    async (e: React.FocusEvent<HTMLInputElement>) => {
      const newTitle = e.target.value.trim();
      if (newTitle && newTitle !== title) {
        setTitle(newTitle);
        await updateCaseStudyTitle(caseStudy.id, newTitle);
      }
    },
    [caseStudy.id, title]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Save on beforeunload if unsaved
  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (saveStatus === "unsaved") {
        e.preventDefault();
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [saveStatus]);

  return (
    <div className="flex flex-col">
      <EditorToolbar
        onAddBlock={handleAddBlock}
        saveStatus={saveStatus}
        caseStudyId={caseStudy.id}
        status={status}
        onSave={handleImmediateSave}
      />

      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        {/* Editable title */}
        <input
          type="text"
          defaultValue={title}
          onBlur={handleTitleBlur}
          placeholder="Case Study Title"
          className="mb-6 w-full text-3xl font-bold outline-none placeholder:text-gray-300"
        />

        {/* Block list */}
        <BlockList
          blocks={blocks}
          onBlocksChange={handleBlocksChange}
          onPickImage={handlePickImage}
          supabaseUrl={supabaseUrl}
        />
      </div>

      {/* Image picker dialog */}
      <ImagePickerDialog
        open={imagePickerState.open}
        onOpenChange={(open) =>
          setImagePickerState((prev) => ({ ...prev, open }))
        }
        images={engagementImages}
        engagementId={caseStudy.engagement_id}
        onSelect={handleImageSelect}
      />
    </div>
  );
}
