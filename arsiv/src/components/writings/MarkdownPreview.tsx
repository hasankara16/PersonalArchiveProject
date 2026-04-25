"use client";

interface MarkdownPreviewProps {
  content: string;
}

/**
 * Simple Markdown renderer — handles headings, bold, italic,
 * strikethrough, lists, blockquotes, code blocks, inline code, and links.
 * No external dependency required.
 */
export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const html = renderMarkdown(content);

  return (
    <div
      className="prose-custom"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function renderMarkdown(md: string): string {
  const lines = md.split("\n");
  const result: string[] = [];
  let inCodeBlock = false;
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code block toggle
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        result.push("</code></pre>");
        inCodeBlock = false;
      } else {
        if (inList) {
          result.push("</ul>");
          inList = false;
        }
        result.push('<pre class="bg-bg-elevated border border-border rounded-card p-3 my-3 overflow-x-auto"><code class="text-sm font-mono text-text-primary">');
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      result.push(escapeHtml(line) + "\n");
      continue;
    }

    // Empty line — close list if open, add break
    if (line.trim() === "") {
      if (inList) {
        result.push("</ul>");
        inList = false;
      }
      result.push("<br/>");
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
    if (headingMatch) {
      if (inList) {
        result.push("</ul>");
        inList = false;
      }
      const level = headingMatch[1].length;
      const text = inlineFormat(headingMatch[2]);
      const sizes: Record<number, string> = {
        1: "text-xl font-display font-bold mt-6 mb-3 text-text-primary",
        2: "text-lg font-display font-semibold mt-5 mb-2 text-text-primary",
        3: "text-base font-display font-semibold mt-4 mb-2 text-text-primary",
        4: "text-sm font-display font-semibold mt-3 mb-1 text-text-primary",
        5: "text-sm font-body mt-2 mb-1 text-text-secondary",
        6: "text-xs font-body mt-2 mb-1 text-text-secondary",
      };
      result.push(`<h${level} class="${sizes[level]}">${text}</h${level}>`);
      continue;
    }

    // Blockquote
    if (line.trim().startsWith(">")) {
      if (inList) {
        result.push("</ul>");
        inList = false;
      }
      const text = inlineFormat(line.replace(/^>\s?/, ""));
      result.push(
        `<blockquote class="border-l-2 border-accent-primary pl-4 my-3 italic text-text-secondary text-sm">${text}</blockquote>`
      );
      continue;
    }

    // Unordered list
    if (line.trim().match(/^[-*+]\s+/)) {
      const text = inlineFormat(line.trim().replace(/^[-*+]\s+/, ""));
      if (!inList) {
        result.push('<ul class="list-disc list-inside space-y-1 my-2">');
        inList = true;
      }
      result.push(`<li class="text-sm text-text-primary">${text}</li>`);
      continue;
    }

    // Ordered list
    const olMatch = line.trim().match(/^(\d+)\.\s+(.+)/);
    if (olMatch) {
      if (inList) {
        result.push("</ul>");
        inList = false;
      }
      const text = inlineFormat(olMatch[2]);
      result.push(`<p class="text-sm text-text-primary ml-4">${olMatch[1]}. ${text}</p>`);
      continue;
    }

    // Horizontal rule
    if (line.trim().match(/^[-*_]{3,}$/)) {
      if (inList) {
        result.push("</ul>");
        inList = false;
      }
      result.push('<hr class="border-border my-4"/>');
      continue;
    }

    // Regular paragraph
    if (inList) {
      result.push("</ul>");
      inList = false;
    }
    result.push(`<p class="text-sm text-text-primary leading-relaxed my-1.5">${inlineFormat(line)}</p>`);
  }

  if (inCodeBlock) result.push("</code></pre>");
  if (inList) result.push("</ul>");

  return result.join("\n");
}

function inlineFormat(text: string): string {
  let out = escapeHtml(text);

  // Bold + italic
  out = out.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  // Bold
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__(.+?)__/g, "<strong>$1</strong>");
  // Italic
  out = out.replace(/\*(.+?)\*/g, "<em>$1</em>");
  out = out.replace(/_(.+?)_/g, "<em>$1</em>");
  // Strikethrough
  out = out.replace(/~~(.+?)~~/g, "<del>$1</del>");
  // Inline code
  out = out.replace(
    /`(.+?)`/g,
    '<code class="bg-bg-elevated px-1.5 py-0.5 rounded text-xs font-mono text-accent-primary">$1</code>'
  );
  // Links
  out = out.replace(
    /\[(.+?)\]\((.+?)\)/g,
    '<a href="$2" class="text-accent-primary underline hover:text-accent-hover" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  return out;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
