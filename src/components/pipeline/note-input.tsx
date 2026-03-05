"use client";

import { useState, useTransition } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { addNote } from "@/app/(dashboard)/pipeline/actions";

interface NoteInputProps {
  engagementId: string;
}

export function NoteInput({ engagementId }: NoteInputProps) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    const trimmed = content.trim();
    if (!trimmed) return;

    startTransition(async () => {
      await addNote(engagementId, trimmed);
      setContent("");
    });
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-200 bg-white p-3 shadow-lg lg:static lg:z-auto lg:mb-6 lg:border-t-0 lg:bg-transparent lg:p-0 lg:shadow-none">
      <div className="flex items-end gap-2 lg:block lg:space-y-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Add a note..."
          className="min-h-[44px] max-h-[120px] flex-1 resize-none lg:min-h-[80px] lg:max-h-none"
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={isPending || !content.trim()}
          className="min-h-[44px] min-w-[44px] shrink-0 lg:float-right"
        >
          <span className="lg:hidden">{isPending ? "..." : "Add"}</span>
          <span className="hidden lg:inline">
            {isPending ? "Adding..." : "Add Note"}
          </span>
        </Button>
      </div>
    </div>
  );
}
