"use client";

import { useState } from "react";
import { Trash2, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { TagSelector } from "./tag-selector";
import { deleteImages, updateImageTags } from "@/lib/images/actions";
import type { ImageTag } from "@/types/images";

interface GalleryActionBarProps {
  selectedCount: number;
  selectedIds: string[];
  engagementId: string;
  onClearSelection: () => void;
  onActionComplete: () => void;
}

export function GalleryActionBar({
  selectedCount,
  selectedIds,
  engagementId,
  onClearSelection,
  onActionComplete,
}: GalleryActionBarProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showTagDialog, setShowTagDialog] = useState(false);
  const [tagSelection, setTagSelection] = useState<ImageTag[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteImages(selectedIds, engagementId);
      onActionComplete();
      onClearSelection();
    } catch {
      // Error handled by server action
    } finally {
      setIsLoading(false);
      setShowDeleteDialog(false);
    }
  };

  const handleTag = async () => {
    setIsLoading(true);
    try {
      await updateImageTags(selectedIds, tagSelection, engagementId);
      onActionComplete();
      onClearSelection();
    } catch {
      // Error handled by server action
    } finally {
      setIsLoading(false);
      setShowTagDialog(false);
      setTagSelection([]);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-2 shadow-sm">
        <span className="text-sm font-medium text-gray-700">
          {selectedCount} selected
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowTagDialog(true)}
          >
            <Tag className="mr-1.5 h-3.5 w-3.5" />
            Tag
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Delete
          </Button>
          <button
            type="button"
            onClick={onClearSelection}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {selectedCount} photos?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500">
            This action cannot be undone. The photos will be permanently deleted
            from storage.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {isLoading ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tag dialog */}
      <Dialog open={showTagDialog} onOpenChange={setShowTagDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set tags for {selectedCount} photos</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <TagSelector
              selected={tagSelection}
              onChange={setTagSelection}
              label="Select tags"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowTagDialog(false);
                setTagSelection([]);
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button onClick={handleTag} disabled={isLoading}>
              {isLoading ? "Updating..." : "Apply tags"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
