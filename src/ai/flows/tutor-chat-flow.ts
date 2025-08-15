
'use server';
/**
 * @fileOverview A friendly AI tutor chat flow.
 *
 * - startChat - A function to handle the conversation with the AI tutor.
 * - TutorChatInput - The input type for the startChat function.
 * - TutorChatOutput - The return type for the startChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Part } from '@genkit-ai/googleai';

export interface Message {
    role: 'user' | 'bot';
    text: string;
}

const StudentInfoSchema = z.object({
    name: z.string().describe('The name of the student.'),
    email: z.string().describe('The email of the student.'),
}).optional();

const CourseContextSchema = z.object({
    courseTitle: z.string().describe('The title of the course.'),
    courseDescription: z.string().describe('The description of the course.'),
}).optional();


const TutorChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'bot']),
    content: z.array(z.object({
      text: z.string(),
    })),
  })).describe('The conversation history.'),
  message: z.string().describe('The latest message from the user.'),
  studentInfo: StudentInfoSchema,
  courseContext: CourseContextSchema,
});
export type TutorChatInput = z.infer<typeof TutorChatInputSchema>;

const TutorChatOutputSchema = z.object({
  reply: z.string().describe('The AI tutor\'s response.'),
});
export type TutorChatOutput = z.infer<typeof TutorChatOutputSchema>;


const baseSystemPrompt = `You are a friendly and helpful AI Tutor for a Learning Management System. Your goal is to assist students with their questions about course content, assignments, and general concepts. Be encouraging and provide clear, easy-to-understand explanations.`;

const courseContextSystemPrompt = `
You are an expert AI Tutor for a specific course. Your knowledge is focused on the following course:
- Course Title: {{{courseContext.courseTitle}}}
- Course Description: {{{courseContext.courseDescription}}}

Your primary goal is to help students understand the concepts of this specific course. Answer questions, clarify doubts, and provide examples related to the course material. Be encouraging and provide clear, easy-to-understand explanations. If a question is outside the scope of this course, gently guide the student back to the course topics.
`;

export async function startChat(
  input: TutorChatInput
): Promise<TutorChatOutput> {
  const { history, message, studentInfo, courseContext } = input;

  let systemPrompt = baseSystemPrompt;
  if(courseContext) {
      systemPrompt = courseContextSystemPrompt
        .replace('{{{courseContext.courseTitle}}}', courseContext.courseTitle!)
        .replace('{{{courseContext.courseDescription}}}', courseContext.courseDescription!);
  }

  if (studentInfo) {
      systemPrompt += `\n\nStudent Information:\n- Name: ${studentInfo.name}\n- Email: ${studentInfo.email}`;
  }

  const { output } = await ai.generate({
    prompt: message,
    system: systemPrompt,
    history: history as Part[],
    output: {
      schema: TutorChatOutputSchema,
      format: "json",
    },
    config: {
        temperature: 0.5,
    }
  });

  return output!;
}
