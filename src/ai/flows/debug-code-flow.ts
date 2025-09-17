'use server';
/**
 * @fileOverview An AI-powered code debugging and correction flow.
 *
 * - debugCode - A function that analyzes code and provides feedback.
 * - DebugCodeInput - The input type for the debugCode function.
 * - DebugCodeOutput - The return type for the debugCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DebugCodeInputSchema = z.object({
  code: z.string().describe('The code snippet to be debugged or corrected.'),
  language: z
    .string()
    .describe('The programming language of the code (e.g., "JavaScript", "HTML", "CSS").'),
});
export type DebugCodeInput = z.infer<typeof DebugCodeInputSchema>;

const DebugCodeOutputSchema = z.object({
  analysis: z
    .string()
    .describe(
      'A detailed analysis of the code, explaining any errors, issues, or potential improvements in Markdown format.'
    ),
  correctedCode: z
    .string()
    .optional()
    .describe('The corrected version of the code, if applicable.'),
});
export type DebugCodeOutput = z.infer<typeof DebugCodeOutputSchema>;

export async function debugCode(
  input: DebugCodeInput
): Promise<DebugCodeOutput> {
  return debugCodeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'debugCodePrompt',
  input: {schema: DebugCodeInputSchema},
  output: {schema: DebugCodeOutputSchema},
  prompt: `You are an expert developer and code reviewer. Your task is to analyze the following code snippet, identify any bugs, provide a clear explanation of the issues, and suggest a corrected version.

Language: {{{language}}}

Code to Analyze:
\`\`\`{{{language}}}
{{{code}}}
\`\`\`

Please perform the following:
1.  Provide a detailed 'analysis' of the code in Markdown. Explain any syntax errors, logical bugs, or areas for improvement. If there are no errors, suggest best practices or optimizations.
2.  If errors are found, provide the fully 'correctedCode'. If the code is already correct, you can omit this field.

Your feedback should be clear, concise, and helpful for a developer learning the language.
`,
});

const debugCodeFlow = ai.defineFlow(
  {
    name: 'debugCodeFlow',
    inputSchema: DebugCodeInputSchema,
    outputSchema: DebugCodeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
