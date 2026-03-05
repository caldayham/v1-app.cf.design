"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Globe, GlobeLock, X, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  publishCaseStudy,
  unpublishCaseStudy,
} from "@/app/(dashboard)/case-studies/actions";

interface PublishButtonProps {
  caseStudyId: string;
  status: "draft" | "published";
  onSave?: () => Promise<void>;
}

function Toast({
  message,
  link,
  onDismiss,
}: {
  message: string;
  link?: string;
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">
      <span>{message}</span>
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-blue-300 underline hover:text-blue-200"
        >
          View <ExternalLink className="h-3 w-3" />
        </a>
      )}
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 text-gray-400 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function PublishButton({ caseStudyId, status, onSave }: PublishButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    link?: string;
  } | null>(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const handlePublish = async () => {
    setIsLoading(true);
    try {
      // Auto-save before publish if there are unsaved changes
      if (onSave) {
        await onSave();
      }

      const result = await publishCaseStudy(caseStudyId);
      setIsOpen(false);

      const publicUrl = process.env.NEXT_PUBLIC_PUBLIC_SITE_URL;
      const liveLink = publicUrl
        ? `${publicUrl}/case-studies/${result.slug}`
        : undefined;

      setToast({
        message: result.revalidated
          ? "Published successfully!"
          : "Published — but the live page may take longer to update (revalidation did not confirm).",
        link: liveLink,
      });

      router.refresh();
    } catch (err) {
      setToast({
        message: `Publish failed: ${err instanceof Error ? err.message : "Unknown error"}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnpublish = async () => {
    setIsLoading(true);
    try {
      const result = await unpublishCaseStudy(caseStudyId);
      setIsOpen(false);
      setToast({
        message: result.revalidated
          ? "Unpublished — reverted to draft"
          : "Unpublished — but the live page may take longer to update (revalidation did not confirm).",
      });
      router.refresh();
    } catch (err) {
      setToast({
        message: `Unpublish failed: ${err instanceof Error ? err.message : "Unknown error"}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isPublished = status === "published";

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <button
            type="button"
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              isPublished
                ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {isPublished ? (
              <>
                <GlobeLock className="h-4 w-4" />
                Unpublish
              </>
            ) : (
              <>
                <Globe className="h-4 w-4" />
                Publish
              </>
            )}
          </button>
        </DialogTrigger>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isPublished ? "Unpublish Case Study" : "Publish Case Study"}
            </DialogTitle>
            <DialogDescription>
              {isPublished
                ? "This will remove the case study from cf.design. It will revert to draft status."
                : "This will publish the case study to cf.design. It will be publicly accessible within seconds."}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              variant={isPublished ? "destructive" : "default"}
              onClick={isPublished ? handleUnpublish : handlePublish}
              disabled={isLoading}
            >
              {isLoading
                ? isPublished
                  ? "Unpublishing..."
                  : "Publishing..."
                : isPublished
                  ? "Unpublish"
                  : "Publish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {toast && (
        <Toast
          message={toast.message}
          link={toast.link}
          onDismiss={dismissToast}
        />
      )}
    </>
  );
}
