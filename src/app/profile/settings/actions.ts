
"use server";

import {
  generateAvatar,
  type GenerateAvatarInput,
  type GenerateAvatarOutput,
} from "@/ai/flows/generate-avatar-flow";

export async function generateAvatarAction(
  values: GenerateAvatarInput
): Promise<{ result: GenerateAvatarOutput | null; error: string | null }> {
  try {
    const result = await generateAvatar(values);
    return { result, error: null };
  } catch (e: any) {
    console.error("Avatar generation error:", e);
    return {
      result: null,
      error: "An error occurred while generating the avatar. Please try again.",
    };
  }
}
