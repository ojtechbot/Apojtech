'use server';
/**
 * @fileOverview A Genkit flow to generate a course structure from raw text content.
 *
 * - createCourseFromContent - A function to generate a course from a block of text.
 * - CreateCourseFromContentInput - The input type for the function.
 * - CreateCourseFromContentOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LessonSchema = z.object({
  id: z.string().describe("A unique ID for the lesson (e.g., 'lesson-1')."),
  title: z.string().describe('The title of the lesson.'),
  type: z.enum(['text', 'video', 'pdf']).default('text'),
  content: z.string().describe('The content of the lesson in Markdown format.'),
});

const CourseSchema = z.object({
  title: z.string().describe('A concise and engaging title for the course.'),
  description: z.string().describe('A brief summary of what the course is about.'),
  lessons: z.array(LessonSchema).describe('An array of lessons generated from the content.'),
});

const CreateCourseFromContentInputSchema = z.object({
  content: z.string().describe('The raw text content of the course to be structured.'),
});
export type CreateCourseFromContentInput = z.infer<typeof CreateCourseFromContentInputSchema>;

const CreateCourseFromContentOutputSchema = z.object({
  course: CourseSchema,
});
export type CreateCourseFromContentOutput = z.infer<typeof CreateCourseFromContentOutputSchema>;

export async function createCourseFromContent(
  input: CreateCourseFromContentInput
): Promise<CreateCourseFromContentOutput> {
  return createCourseFromContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createCourseFromContentPrompt',
  input: {schema: CreateCourseFromContentInputSchema},
  output: {schema: CreateCourseFromContentOutputSchema},
  prompt: `You are an expert instructional designer. Your task is to take a block of raw text content and structure it into a coherent online course.

Analyze the provided content and perform the following actions:
1.  Generate a clear and engaging 'title' for the entire course.
2.  Write a brief 'description' that summarizes the course content.
3.  Break down the content into logical 'lessons'. Each lesson should have:
    - A unique 'id' (e.g., "lesson-1", "lesson-2").
    - A descriptive 'title'.
    - The 'type' should be 'text'.
    - The 'content' of the lesson, formatted in clean Markdown.

Ensure the output is a single JSON object that strictly follows the provided schema.

Raw Content to Structure:
---
{{{content}}}
---
`,
});

const createCourseFromContentFlow = ai.defineFlow(
  {
    name: 'createCourseFromContentFlow',
    inputSchema: CreateCourseFromContentInputSchema,
    outputSchema: CreateCourseFromContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
