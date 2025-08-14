'use server';
/**
 * @fileOverview AI summarization flow for course content.
 *
 * - summarizeCourseContent - A function that summarizes course content.
 * - SummarizeCourseContentInput - The input type for the summarizeCourseContent function.
 * - SummarizeCourseContentOutput - The return type for the summarizeCourseContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCourseContentInputSchema = z.object({
  content: z
    .string()
    .describe('The course content to be summarized.'),
});
export type SummarizeCourseContentInput = z.infer<typeof SummarizeCourseContentInputSchema>;

const SummarizeCourseContentOutputSchema = z.object({
  summary: z.string().describe('The summarized course content.'),
});
export type SummarizeCourseContentOutput = z.infer<typeof SummarizeCourseContentOutputSchema>;

export async function summarizeCourseContent(input: SummarizeCourseContentInput): Promise<SummarizeCourseContentOutput> {
  return summarizeCourseContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeCourseContentPrompt',
  input: {schema: SummarizeCourseContentInputSchema},
  output: {schema: SummarizeCourseContentOutputSchema},
  prompt: `Summarize the following course content for a student to quickly grasp the key concepts:\n\n{{{content}}}`,
});

const summarizeCourseContentFlow = ai.defineFlow(
  {
    name: 'summarizeCourseContentFlow',
    inputSchema: SummarizeCourseContentInputSchema,
    outputSchema: SummarizeCourseContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
