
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
  avatarDataUri: z.string().describe("The generated avatar image as a data URI, which must include a MIME type and use Base64 encoding. Expected format: 'data:image/png;base64,<encoded_data>'."),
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
    const response = await ai.generate({
      // IMPORTANT: ONLY this model can generate images.
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate a square profile picture avatar based on the following description: "${input.description}". The avatar should be clean, modern, and suitable for a user profile.`,
      config: {
        // You MUST request both TEXT and IMAGE modalities.
        responseModalities: ['TEXT', 'IMAGE'],
        // Request a square aspect ratio for the avatar
        aspectRatio: '1:1',
      },
    });

    const media = response.media();
    if (!media?.url) {
      throw new Error('Image generation failed to return an avatar.');
    }
    
    return {
      avatarDataUri: media.url,
    };
  }
);
