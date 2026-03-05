"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import type { BodyBlock as BodyBlockType, JSONContent } from "@/types/case-studies";

interface BodyBlockProps {
  block: BodyBlockType;
  onChange: (block: BodyBlockType) => void;
}

export function BodyBlock({ block, onChange }: BodyBlockProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false, // Headings managed at block level
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline cursor-pointer",
        },
      }),
      Placeholder.configure({
        placeholder: "Write your story...",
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
        class: "prose prose-sm max-w-none outline-none min-h-[2rem] px-1 py-0.5",
      },
    },
  });

  return <EditorContent editor={editor} />;
}
