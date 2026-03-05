"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UploadZone } from "./upload-zone";
import { ImageGallery } from "./image-gallery";
import { getThumbnailUrl } from "@/lib/images/storage";
import type { EngagementImage } from "@/types/images";

interface EngagementImagesSectionProps {
  engagementId: string;
  images: EngagementImage[];
  imageCount: number;
}

export function EngagementImagesSection({
  engagementId,
  images,
  imageCount,
}: EngagementImagesSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const router = useRouter();

  const handleRefresh = () => {
    router.refresh();
  };

  // Empty state
  if (imageCount === 0 && !isExpanded) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-gray-400" />
            <h3 className="text-sm font-medium text-gray-700">Photos</h3>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowUpload(true)}
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            Upload photos
          </Button>
        </div>
        {showUpload ? (
          <div className="mt-4">
            <UploadZone
              engagementId={engagementId}
              onUploadComplete={handleRefresh}
            />
          </div>
        ) : (
          <p className="mt-3 text-center text-sm text-gray-400">
            No photos yet
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          <Camera className="h-4 w-4 text-gray-400" />
          <span>Photos</span>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
            {imageCount}
          </span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5 text-gray-400" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          )}
        </button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowUpload(!showUpload)}
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add photos
        </Button>
      </div>

      {/* Upload zone */}
      {showUpload && (
        <div className="mt-4">
          <UploadZone
            engagementId={engagementId}
            onUploadComplete={handleRefresh}
          />
        </div>
      )}

      {/* Collapsed: thumbnail preview strip */}
      {!isExpanded && images.length > 0 && (
        <div className="mt-3 flex items-center gap-2">
          {images.slice(0, 5).map((image) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setIsExpanded(true)}
              className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-gray-100"
            >
              <img
                src={getThumbnailUrl(image.storage_path)}
                alt={image.filename}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
          {imageCount > 5 && (
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md bg-gray-100 text-xs font-medium text-gray-500 hover:bg-gray-200"
            >
              +{imageCount - 5}
            </button>
          )}
        </div>
      )}

      {/* Expanded: full gallery */}
      {isExpanded && (
        <div className="mt-4">
          <ImageGallery
            images={images}
            engagementId={engagementId}
            onRefresh={handleRefresh}
          />
        </div>
      )}
    </div>
  );
}
