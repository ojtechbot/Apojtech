
'use server';
/**
 * @fileOverview A Genkit flow to generate a quiz from course content.
 *
 * - generateQuizFromContent - A function to generate a quiz from a block of text.
 * - GenerateQuizFromContentInput - The input type for the function.
 * - GenerateQuizFromContentOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const QuestionSchema = z.object({
  text: z.string().describe('The question text.'),
  answers: z.array(z.string()).length(4).describe('An array of four possible answers.'),
  correctAnswer: z.number().min(0).max(3).describe('The index of the correct answer in the answers array.'),
});

const QuizSchema = z.object({
  title: z.string().describe('A concise title for the quiz, derived from the course title.'),
  courseName: z.string().describe('The name of the course this quiz belongs to.'),
  questions: z.array(QuestionSchema).describe('An array of questions for the quiz.'),
});

const GenerateQuizFromContentInputSchema = z.object({
  courseTitle: z.string().describe('The title of the course the content is from.'),
  content: z.string().describe('The raw text content from course lessons to be turned into a quiz.'),
});
export type GenerateQuizFromContentInput = z.infer<typeof GenerateQuizFromContentInputSchema>;

const GenerateQuizFromContentOutputSchema = z.object({
  quiz: QuizSchema,
});
export type GenerateQuizFromContentOutput = z.infer<typeof GenerateQuizFromContentOutputSchema>;

export async function generateQuizFromContent(
  input: GenerateQuizFromContentInput
): Promise<GenerateQuizFromContentOutput> {
  return generateQuizFromContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateQuizFromContentPrompt',
  input: {schema: GenerateQuizFromContentInputSchema},
  output: {schema: GenerateQuizFromContentOutputSchema},
  prompt: `You are an expert educator. Your task is to create a multiple-choice quiz based on the provided course content.

Course Title: {{{courseTitle}}}

Content to generate quiz from:
---
{{{content}}}
---

Based on the content, perform the following:
1.  Generate a 'title' for the quiz. It should be related to the course title (e.g., "Quiz: Introduction to JavaScript").
2.  Set the 'courseName' to the provided course title.
3.  Create a list of 'questions'. Each question must have:
    - Clear and relevant 'text'.
    - An array of four distinct 'answers'.
    - The 'correctAnswer' index (0-3).

Ensure the output is a single JSON object that strictly follows the provided schema. The questions should test the key concepts from the content.
`,
});

const generateQuizFromContentFlow = ai.defineFlow(
  {
    name: 'generateQuizFromContentFlow',
    inputSchema: GenerateQuizFromContentInputSchema,
    outputSchema: GenerateQuizFromContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
