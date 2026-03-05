"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import type { QuoteBlock as QuoteBlockType, JSONContent } from "@/types/case-studies";

interface QuoteBlockProps {
  block: QuoteBlockType;
  onChange: (block: QuoteBlockType) => void;
}

export function QuoteBlock({ block, onChange }: QuoteBlockProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false, // We provide the blockquote wrapper
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline cursor-pointer",
        },
      }),
      Placeholder.configure({
        placeholder: "Add a quote...",
      }),
    ],
    content: block.content.richText as JSONContent,
    onUpdate: ({ editor }) => {
      onChange({
        ...block,
        content: { richText: editor.getJSON() as JSONContent },
      });
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none outline-none min-h-[1.5rem] italic",
      },
    },
  });

  return (
    <div className="border-l-4 border-gray-300 bg-gray-50 py-2 pl-4 pr-2 rounded-r-md">
      <EditorContent editor={editor} />
    </div>
  );
}
