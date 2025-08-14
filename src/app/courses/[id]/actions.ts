"use server";

import {
  summarizeCourseContent,
  type SummarizeCourseContentOutput,
} from "@/ai/flows/summarize-course-content";

export async function summarizeSyllabus(
  content: string
): Promise<{ summary: string | null; error: string | null }> {
  try {
    const result: SummarizeCourseContentOutput = await summarizeCourseContent({ content });
    if (result.summary) {
      return { summary: result.summary, error: null };
    }
    return { summary: null, error: "Failed to generate a summary." };
  } catch (e: any) {
    console.error("Summarization error:", e);
    return {
      summary: null,
      error: "An error occurred while summarizing the content. Please try again.",
    };
  }
}
