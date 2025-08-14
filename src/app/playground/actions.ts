
"use server";

import {
  generateProjectReadme,
  type GenerateProjectReadmeInput,
  type GenerateProjectReadmeOutput,
} from "@/ai/flows/generate-project-readme-flow";

export async function generateReadme(
  values: GenerateProjectReadmeInput
): Promise<{ result: GenerateProjectReadmeOutput | null; error: string | null }> {
  try {
    const result = await generateProjectReadme(values);
    return { result, error: null };
  } catch (e: any) {
    console.error("README generation error:", e);
    return {
      result: null,
      error: "An error occurred while generating the README. Please try again.",
    };
  }
}
