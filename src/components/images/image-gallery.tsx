"use client";

import { useState, useRef, useCallback, useMemo } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Camera } from "lucide-react";
import { TagFilter } from "./tag-filter";
import { ImageThumbnail } from "./image-thumbnail";
import { ImageLightbox } from "./image-lightbox";
import { GalleryActionBar } from "./gallery-action-bar";
import type { EngagementImage, ImageTag } from "@/types/images";

interface ImageGalleryProps {
  images: EngagementImage[];
  engagementId: string;
  onRefresh?: () => void;
}

const COLUMNS = 4;
const THUMBNAIL_SIZE = 180;
const GAP = 8;

export function ImageGallery({
  images,
  engagementId,
  onRefresh,
}: ImageGalleryProps) {
  const [activeTags, setActiveTags] = useState<ImageTag[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  const filteredImages = useMemo(() => {
    if (activeTags.length === 0) return images;
    return images.filter((img) =>
      img.tags.some((tag) => activeTags.includes(tag as ImageTag))
    );
  }, [images, activeTags]);

  const rowCount = Math.ceil(filteredImages.length / COLUMNS);

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => THUMBNAIL_SIZE + GAP,
    overscan: 5,
  });

  const handleToggleTag = useCallback((tag: ImageTag) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleSelect = useCallback((id: string) => {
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

  const handleClearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const handleActionComplete = useCallback(() => {
    onRefresh?.();
  }, [onRefresh]);

  // Empty states
  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <Camera className="mb-3 h-10 w-10" />
        <p className="text-sm font-medium">No photos yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Action bar (when images selected) */}
      {selectedIds.size > 0 && (
        <GalleryActionBar
          selectedCount={selectedIds.size}
          selectedIds={Array.from(selectedIds)}
          engagementId={engagementId}
          onClearSelection={handleClearSelection}
          onActionComplete={handleActionComplete}
        />
      )}

      {/* Tag filter */}
      <TagFilter activeTags={activeTags} onToggle={handleToggleTag} />

      {/* Filtered empty state */}
      {filteredImages.length === 0 && images.length > 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-gray-400">
          <p className="text-sm">No photos match the selected filters</p>
        </div>
      )}

      {/* Virtualized grid */}
      {filteredImages.length > 0 && (
        <div
          ref={parentRef}
          className="overflow-auto"
          style={{ height: `calc(100vh - 20rem)`, minHeight: "300px" }}
        >
          <div
            style={{
              height: virtualizer.getTotalSize(),
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => (
              <div
                key={virtualRow.key}
                style={{
                  position: "absolute",
                  top: virtualRow.start,
                  left: 0,
                  right: 0,
                  height: virtualRow.size,
                  display: "grid",
                  gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`,
                  gap: `${GAP}px`,
                  paddingBottom: `${GAP}px`,
                }}
              >
                {Array.from({ length: COLUMNS }).map((_, colIndex) => {
                  const imageIndex = virtualRow.index * COLUMNS + colIndex;
                  if (imageIndex >= filteredImages.length) return null;
                  const image = filteredImages[imageIndex];
                  return (
                    <ImageThumbnail
                      key={image.id}
                      image={image}
                      isSelected={selectedIds.has(image.id)}
                      onSelect={handleSelect}
                      onClick={() => setLightboxIndex(imageIndex)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <ImageLightbox
          images={filteredImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}
