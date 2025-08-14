"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function CourseContent({ content }: { content: string }) {
  return (
    <div className="prose dark:prose-invert">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
