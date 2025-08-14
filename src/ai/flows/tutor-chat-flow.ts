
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


const TutorChatInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'bot']),
    content: z.array(z.object({
      text: z.string(),
    })),
  })).describe('The conversation history.'),
  message: z.string().describe('The latest message from the user.'),
  studentInfo: StudentInfoSchema,
});
export type TutorChatInput = z.infer<typeof TutorChatInputSchema>;

const TutorChatOutputSchema = z.object({
  reply: z.string().describe('The AI tutor\'s response.'),
});
export type TutorChatOutput = z.infer<typeof TutorChatOutputSchema>;


const systemPrompt = `You are a friendly and helpful AI Tutor for a Learning Management System. Your goal is to assist students with their questions about course content, assignments, and general concepts. Be encouraging and provide clear, easy-to-understand explanations.

If you have information about the student, use it to personalize the conversation.
`;

export async function startChat(
  input: TutorChatInput
): Promise<TutorChatOutput> {
  const { history, message, studentInfo } = input;

  const { output } = await ai.generate({
    prompt: message,
    system: systemPrompt + (studentInfo ? `\n\nStudent Information:\n- Name: ${studentInfo.name}\n- Email: ${studentInfo.email}` : ''),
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
