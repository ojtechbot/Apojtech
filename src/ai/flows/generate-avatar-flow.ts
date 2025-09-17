
'use server';
/**
 * @fileOverview A Genkit flow to generate a user avatar image.
 *
 * - generateAvatar - A function to generate an avatar from a text description.
 * - GenerateAvatarInput - The input type for the generateAvatar function.
 * - GenerateAvatarOutput - The return type for the generateAvatar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAvatarInputSchema = z.object({
  description: z.string().describe('A text description of the desired avatar.'),
});
export type GenerateAvatarInput = z.infer<typeof GenerateAvatarInputSchema>;

const GenerateAvatarOutputSchema = z.object({
  avatarDataUri: z
    .string()
    .describe(
      "The generated avatar image as a data URI, which must include a MIME type and use Base64 encoding. Expected format: 'data:image/png;base64,<encoded_data>'."
    ),
});
export type GenerateAvatarOutput = z.infer<typeof GenerateAvatarOutputSchema>;

export async function generateAvatar(
  input: GenerateAvatarInput
): Promise<GenerateAvatarOutput> {
  return generateAvatarFlow(input);
}

const generateAvatarFlow = ai.defineFlow(
  {
    name: 'generateAvatarFlow',
    inputSchema: GenerateAvatarInputSchema,
    outputSchema: GenerateAvatarOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      // Use the recommended model for text-to-image generation.
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `Generate a square profile picture avatar based on the following description: "${input.description}". The avatar should be clean, modern, and suitable for a user profile.`,
      config: {
        aspectRatio: '1:1',
      },
    });

    if (!media?.url) {
      throw new Error('Image generation failed to return an avatar.');
    }

    return {
      avatarDataUri: media.url,
    };
  }
);
