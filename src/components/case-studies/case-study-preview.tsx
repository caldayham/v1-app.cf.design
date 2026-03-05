import type {
  Block,
  ColumnChildBlock,
  JSONContent,
} from "@/types/case-studies";

interface CaseStudyPreviewProps {
  title: string;
  blocks: Block[];
  supabaseUrl: string;
}

// Simple renderer for Tiptap JSONContent to HTML-like React elements
function renderRichText(content: JSONContent): React.ReactNode {
  if (!content || (!content.content && !content.text)) {
    return null;
  }

  if (content.text) {
    let node: React.ReactNode = content.text;
    if (content.marks) {
      for (const mark of content.marks) {
        switch (mark.type) {
          case "bold":
            node = <strong key={mark.type}>{node}</strong>;
            break;
          case "italic":
            node = <em key={mark.type}>{node}</em>;
            break;
          case "underline":
            node = <u key={mark.type}>{node}</u>;
            break;
          case "strike":
            node = <s key={mark.type}>{node}</s>;
            break;
          case "link":
            node = (
              <a
                key={mark.type}
                href={mark.attrs?.href as string}
                className="text-blue-600 underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {node}
              </a>
            );
            break;
        }
      }
    }
    return node;
  }

  if (content.content) {
    const children = content.content.map((child, i) => (
      <RichTextNode key={i} content={child} />
    ));

    switch (content.type) {
      case "paragraph":
        return <p className="mb-2 leading-relaxed">{children}</p>;
      case "bulletList":
        return <ul className="mb-2 list-disc pl-5">{children}</ul>;
      case "orderedList":
        return <ol className="mb-2 list-decimal pl-5">{children}</ol>;
      case "listItem":
        return <li className="mb-1">{children}</li>;
      case "doc":
        return <>{children}</>;
      default:
        return <>{children}</>;
    }
  }

  return null;
}

function RichTextNode({ content }: { content: JSONContent }) {
  return <>{renderRichText(content)}</>;
}

function PreviewBlock({
  block,
  supabaseUrl,
}: {
  block: Block | ColumnChildBlock;
  supabaseUrl: string;
}) {
  switch (block.type) {
    case "heading": {
      const Tag = `h${block.content.level}` as "h1" | "h2" | "h3";
      const styles = {
        1: "text-3xl font-bold mb-4",
        2: "text-2xl font-semibold mb-3",
        3: "text-xl font-medium mb-2",
      };
      return <Tag className={styles[block.content.level]}>{block.content.text}</Tag>;
    }

    case "body":
      return (
        <div className="prose prose-sm max-w-none mb-4">
          {renderRichText(block.content.richText)}
        </div>
      );

    case "image": {
      if (!block.content.imageId) return null;
      const imageUrl = `${supabaseUrl}/storage/v1/object/public/engagement-images/${block.content.storagePath}`;
      return (
        <figure className="mb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={block.content.caption || "Case study image"}
            className="h-auto w-full rounded-lg"
          />
          {block.content.caption && (
            <figcaption className="mt-2 text-center text-sm text-gray-500">
              {block.content.caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case "quote":
      return (
        <blockquote className="mb-4 border-l-4 border-gray-300 bg-gray-50 py-2 pl-4 pr-2 italic rounded-r-md">
          <div className="prose prose-sm max-w-none">
            {renderRichText(block.content.richText)}
          </div>
        </blockquote>
      );

    case "columns":
      return (
        <div className="mb-4 grid grid-cols-2 gap-6">
          <div className="space-y-2">
            {block.content.left.map((child) => (
              <PreviewBlock
                key={child.id}
                block={child}
                supabaseUrl={supabaseUrl}
              />
            ))}
          </div>
          <div className="space-y-2">
            {block.content.right.map((child) => (
              <PreviewBlock
                key={child.id}
                block={child}
                supabaseUrl={supabaseUrl}
              />
            ))}
          </div>
        </div>
      );
  }
}

export function CaseStudyPreview({
  title,
  blocks,
  supabaseUrl,
}: CaseStudyPreviewProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-8 text-4xl font-bold">{title}</h1>
      <div className="space-y-2">
        {blocks.map((block) => (
          <PreviewBlock
            key={block.id}
            block={block}
            supabaseUrl={supabaseUrl}
          />
        ))}
      </div>
    </div>
  );
}
