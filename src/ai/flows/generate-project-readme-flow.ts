'use server';
/**
 * @fileOverview A Genkit flow to generate a README.md file for a new project.
 *
 * - generateProjectReadme - A function to generate a README.md file from a project description.
 * - GenerateProjectReadmeInput - The input type for the generateProjectReadme function.
 * - GenerateProjectReadmeOutput - The return type for the generateProjectReadme function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProjectReadmeInputSchema = z.object({
  description: z.string().describe('A description of the project.'),
});
export type GenerateProjectReadmeInput = z.infer<typeof GenerateProjectReadmeInputSchema>;

const GenerateProjectReadmeOutputSchema = z.object({
  readme: z.string().describe('The generated README.md content.'),
});
export type GenerateProjectReadmeOutput = z.infer<typeof GenerateProjectReadmeOutputSchema>;

export async function generateProjectReadme(
  input: GenerateProjectReadmeInput
): Promise<GenerateProjectReadmeOutput> {
  return generateProjectReadmeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProjectReadmePrompt',
  input: {schema: GenerateProjectReadmeInputSchema},
  output: {schema: GenerateProjectReadmeOutputSchema},
  prompt: `You are a helpful assistant that generates a README.md file for a new programming project based on a user's description.

Project Description:
"{{{description}}}"

Based on the description, create a professional README.md file. It should include:
- A clear title.
- A brief "About The Project" section.
- A "Features" section with a bulleted list of key features.
- A "Getting Started" section with placeholder instructions.

Format the output as clean, readable Markdown.
`,
});

const generateProjectReadmeFlow = ai.defineFlow(
  {
    name: 'generateProjectReadmeFlow',
    inputSchema: GenerateProjectReadmeInputSchema,
    outputSchema: GenerateProjectReadmeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
