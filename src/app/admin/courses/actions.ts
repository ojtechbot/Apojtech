
"use server";

import {
  createCourseFromContent,
  type CreateCourseFromContentInput,
  type CreateCourseFromContentOutput,
} from "@/ai/flows/create-course-from-content-flow";
import {
  generateQuizFromContent,
  type GenerateQuizFromContentInput,
  type GenerateQuizFromContentOutput
} from "@/ai/flows/generate-quiz-from-content-flow";

export async function createCourseFromContentAction(
  values: CreateCourseFromContentInput
): Promise<{ result: CreateCourseFromContentOutput | null; error: string | null }> {
  try {
    const result = await createCourseFromContent(values);
    return { result, error: null };
  } catch (e: any) {
    console.error("Course creation error:", e);
    return {
      result: null,
      error: "An error occurred while creating the course. Please try again.",
    };
  }
}

export async function generateQuizAction(
  values: GenerateQuizFromContentInput
): Promise<{ result: GenerateQuizFromContentOutput | null; error: string | null }> {
  try {
    const result = await generateQuizFromContent(values);
    return { result, error: null };
  } catch (e: any) {
    console.error("Quiz generation error:", e);
    return {
      result: null,
      error: "An error occurred while generating the quiz. Please try again.",
    };
  }
}
