'use server';
/**
 * @fileOverview A Genkit flow to generate a course banner image.
 *
 * - generateCourseImage - A function to generate a course image from a text description.
 * - GenerateCourseImageInput - The input type for the function.
 * - GenerateCourseImageOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCourseImageInputSchema = z.object({
  title: z.string().describe('The title of the course.'),
  description: z.string().describe('A brief description of the course.'),
});
export type GenerateCourseImageInput = z.infer<typeof GenerateCourseImageInputSchema>;

const GenerateCourseImageOutputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "The generated image as a data URI, which must include a MIME type and use Base64 encoding. Expected format: 'data:image/png;base64,<encoded_data>'."
    ),
});
export type GenerateCourseImageOutput = z.infer<typeof GenerateCourseImageOutputSchema>;

export async function generateCourseImage(
  input: GenerateCourseImageInput
): Promise<GenerateCourseImageOutput> {
  return generateCourseImageFlow(input);
}

const generateCourseImageFlow = ai.defineFlow(
  {
    name: 'generateCourseImageFlow',
    inputSchema: GenerateCourseImageInputSchema,
    outputSchema: GenerateCourseImageOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `Generate a visually appealing and professional banner illustration for an online course. The banner should be abstract and conceptual, avoiding text.
      
      Course Title: "${input.title}"
      Course Description: "${input.description}"

      The style should be modern, clean, and suitable for an educational platform. Use a vibrant but professional color palette. Aspect ratio must be 16:9.`,
      config: {
        aspectRatio: '16:9',
      },
    });

    if (!media?.url) {
      throw new Error('Image generation failed to return an image.');
    }

    return {
      imageDataUri: media.url,
    };
  }
);
