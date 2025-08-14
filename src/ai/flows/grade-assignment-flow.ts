'use server';
/**
 * @fileOverview An AI-powered assignment grading flow.
 *
 * - gradeAssignment - A function that handles the assignment grading process.
 * - GradeAssignmentInput - The input type for the gradeAssignment function.
 * - GradeAssignmentOutput - The return type for the gradeAssignment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GradeAssignmentInputSchema = z.object({
  assignmentTitle: z.string().describe('The title of the assignment.'),
  assignmentDescription: z
    .string()
    .describe('The detailed description or requirements of the assignment.'),
  studentSubmission: z.string().describe("The student's submission content, which may include code from multiple files (e.g., HTML, CSS, JS)."),
});
export type GradeAssignmentInput = z.infer<typeof GradeAssignmentInputSchema>;

const GradeAssignmentOutputSchema = z.object({
  grade: z
    .number()
    .describe(
      'A numerical grade for the assignment, out of 100.'
    ),
  feedback: z
    .string()
    .describe(
      'Detailed, constructive feedback for the student, explaining the grade and suggesting improvements.'
    ),
});
export type GradeAssignmentOutput = z.infer<typeof GradeAssignmentOutputSchema>;

export async function gradeAssignment(
  input: GradeAssignmentInput
): Promise<GradeAssignmentOutput> {
  return gradeAssignmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'gradeAssignmentPrompt',
  input: {schema: GradeAssignmentInputSchema},
  output: {schema: GradeAssignmentOutputSchema},
  prompt: `You are an expert Teaching Assistant responsible for grading student assignments.

Analyze the student's submission based on the assignment requirements and provide a fair grade and constructive feedback. The submission may contain code from multiple files (HTML, CSS, JavaScript).

Assignment Title: {{{assignmentTitle}}}
Assignment Description:
{{{assignmentDescription}}}

Student Submission:
\`\`\`
{{{studentSubmission}}}
\`\`\`

Please provide a numerical grade out of 100 and detailed feedback. The feedback should be encouraging, highlight what the student did well, and clearly explain areas for improvement, considering how the different code files work together.
`,
});

const gradeAssignmentFlow = ai.defineFlow(
  {
    name: 'gradeAssignmentFlow',
    inputSchema: GradeAssignmentInputSchema,
    outputSchema: GradeAssignmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
