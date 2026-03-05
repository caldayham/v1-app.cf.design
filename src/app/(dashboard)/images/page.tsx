import Link from "next/link";
import { Camera } from "lucide-react";
import { getRecentImages } from "@/lib/images/queries";
import { TAG_LABELS, type ImageTag } from "@/types/images";

function getPublicUrl(storagePath: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${supabaseUrl}/storage/v1/object/public/engagement-images/${storagePath}`;
}

function getThumbnailPublicUrl(storagePath: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  return `${supabaseUrl}/storage/v1/render/image/public/engagement-images/${storagePath}?width=300&height=300&resize=cover`;
}

export default async function ImagesPage() {
  const images = await getRecentImages(50);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Images</h1>
        <p className="mt-1 text-sm text-gray-500">
          Recent uploads across all engagements
        </p>
      </div>

      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Camera className="mb-3 h-10 w-10" />
          <p className="text-sm font-medium">No photos uploaded yet</p>
          <p className="mt-1 text-xs text-gray-400">
            Upload photos from an engagement detail page
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {images.map((image) => (
            <Link
              key={image.id}
              href={`/pipeline/${image.engagement_id}`}
              className="group block overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden bg-gray-100">
                <img
                  src={getThumbnailPublicUrl(image.storage_path)}
                  alt={image.filename}
                  className="h-full w-full object-cover object-center transition-transform group-hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getPublicUrl(
                      image.storage_path
                    );
                  }}
                />
              </div>
              <div className="p-2">
                <p className="truncate text-xs font-medium text-gray-700">
                  {image.client_name}
                </p>
                <p className="truncate text-xs text-gray-400">
                  {image.filename}
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {new Date(image.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                {image.tags.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-0.5">
                    {image.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500"
                      >
                        {TAG_LABELS[tag as ImageTag]}
                      </span>
                    ))}
                    {image.tags.length > 2 && (
                      <span className="text-[10px] text-gray-400">
                        +{image.tags.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
