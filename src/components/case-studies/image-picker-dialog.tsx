"use client";

import { useState, useCallback, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TagFilter } from "@/components/images/tag-filter";
import { ImageThumbnail } from "@/components/images/image-thumbnail";
import { ImageIcon } from "lucide-react";
import type { EngagementImage, ImageTag } from "@/types/images";

interface ImagePickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: EngagementImage[];
  engagementId: string;
  onSelect: (images: EngagementImage[]) => void;
}

export function ImagePickerDialog({
  open,
  onOpenChange,
  images,
  engagementId,
  onSelect,
}: ImagePickerDialogProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeTags, setActiveTags] = useState<ImageTag[]>([]);

  // Filter images by active tags
  const filteredImages = useMemo(() => {
    if (activeTags.length === 0) return images;
    return images.filter((img) =>
      img.tags.some((tag) => activeTags.includes(tag))
    );
  }, [images, activeTags]);

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleTagToggle = useCallback((tag: ImageTag) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleConfirm = useCallback(() => {
    const selected = images.filter((img) => selectedIds.has(img.id));
    onSelect(selected);
    setSelectedIds(new Set());
    setActiveTags([]);
  }, [images, selectedIds, onSelect]);

  const handleCancel = useCallback(() => {
    onOpenChange(false);
    setSelectedIds(new Set());
    setActiveTags([]);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[80vh] max-w-4xl flex-col">
        <DialogHeader>
          <DialogTitle>Select Images</DialogTitle>
        </DialogHeader>

        {images.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-gray-400">
            <ImageIcon className="h-10 w-10" />
            <p className="text-sm">
              No images uploaded for this engagement
            </p>
          </div>
        ) : (
          <>
            {/* Tag filter */}
            <div className="flex-shrink-0 border-b pb-2">
              <TagFilter activeTags={activeTags} onToggle={handleTagToggle} />
            </div>

            {/* Image grid */}
            <div className="flex-1 overflow-y-auto py-2">
              <div className="grid grid-cols-4 gap-2">
                {filteredImages.map((image) => (
                  <ImageThumbnail
                    key={image.id}
                    image={image}
                    isSelected={selectedIds.has(image.id)}
                    onSelect={handleToggleSelect}
                    onClick={() => handleToggleSelect(image.id)}
                  />
                ))}
              </div>
              {filteredImages.length === 0 && activeTags.length > 0 && (
                <p className="py-8 text-center text-sm text-gray-400">
                  No images match the selected tags
                </p>
              )}
            </div>
          </>
        )}

        <DialogFooter className="flex-shrink-0 border-t pt-2">
          <span className="mr-auto text-sm text-gray-500">
            {selectedIds.size} image{selectedIds.size !== 1 ? "s" : ""} selected
          </span>
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={selectedIds.size === 0}>
            Add Image{selectedIds.size !== 1 ? "s" : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
