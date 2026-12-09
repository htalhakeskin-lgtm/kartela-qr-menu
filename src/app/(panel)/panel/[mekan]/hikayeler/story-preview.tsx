"use client";

import { StoryMarkdown } from "@/components/markdown/story-markdown";

/**
 * The body as Keşfet renders it (same renderer and safety rules, K-34), in the panel's neutral
 * type. Loaded only when the preview is opened.
 */
export default function StoryPreview({ markdown, lang }: { markdown: string; lang: string }) {
  return (
    <div
      lang={lang}
      dir={lang === "ar" ? "rtl" : undefined}
      className="flex flex-col gap-3 rounded-md border border-border bg-background px-4 py-3 text-base leading-relaxed [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
    >
      {markdown.trim() ? (
        <StoryMarkdown markdown={markdown} />
      ) : (
        <p className="text-muted-foreground">Metin boş.</p>
      )}
    </div>
  );
}
