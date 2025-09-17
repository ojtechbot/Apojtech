
"use server";

import {
  generateProjectReadme,
  type GenerateProjectReadmeInput,
  type GenerateProjectReadmeOutput,
} from "@/ai/flows/generate-project-readme-flow";
import {
  debugCode,
  type DebugCodeInput,
  type DebugCodeOutput,
} from "@/ai/flows/debug-code-flow";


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

export async function debugCodeAction(
  values: DebugCodeInput
): Promise<{ result: DebugCodeOutput | null; error: string | null }> {
  try {
    const result = await debugCode(values);
    return { result, error: null };
  } catch (e: any) {
    console.error("Code debugging error:", e);
    return {
      result: null,
      error: "An error occurred while debugging the code. Please try again.",
    };
  }
}
