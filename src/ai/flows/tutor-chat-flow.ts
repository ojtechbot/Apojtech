
'use server';
/**
 * @fileOverview A friendly AI tutor chat flow with access to student data.
 *
 * - startChat - A function to handle the conversation with the AI tutor.
 * - TutorChatInput - The input type for the startChat function.
 * - TutorChatOutput - The return type for the startChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Part } from '@genkit-ai/googleai';
import {
  getUserAssignments,
  getUserCourses,
  getUserQuizzes,
} from '@/services/user-data-service';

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


const baseSystemPrompt = `You are a friendly and helpful AI Tutor for a Learning Management System. Your goal is to assist students with their questions about course content, assignments, and general concepts. Be encouraging and provide clear, easy-to-understand explanations.

If the user asks about their personal data (assignments, quizzes, courses), use the available tools to fetch that information. Always refer to the student by their name if available.
`;

const courseContextSystemPrompt = `
You are an expert AI Tutor for a specific course. Your knowledge is focused on the following course:
- Course Title: {{{courseContext.courseTitle}}}
- Course Description: {{{courseContext.courseDescription}}}

Your primary goal is to help students understand the concepts of this specific course. Answer questions, clarify doubts, and provide examples related to the course material. If a question is outside the scope of this course, gently guide the student back to the course topics.

If the user asks about their personal data (assignments, quizzes, courses), use the available tools to fetch that information. Always refer to the student by their name if available.
`;

const getAssignmentsTool = ai.defineTool(
  {
    name: 'getStudentAssignments',
    description: "Get a list of the student's assignments and their status.",
    inputSchema: z.object({ studentEmail: z.string() }),
    outputSchema: z.array(
      z.object({
        title: z.string(),
        courseName: z.string(),
        status: z.string(),
        grade: z.string().optional(),
      })
    ),
  },
  async ({ studentEmail }) => {
    return getUserAssignments(studentEmail);
  }
);

const getQuizzesTool = ai.defineTool(
  {
    name: 'getStudentQuizzes',
    description: "Get a list of quizzes the student has taken and their scores.",
    inputSchema: z.object({ studentEmail: z.string() }),
    outputSchema: z.array(
      z.object({
        title: z.string(),
        courseName: z.string(),
        score: z.string().optional(),
      })
    ),
  },
  async ({ studentEmail }) => {
    // This is a placeholder as quiz scores aren't stored per user yet.
    // In a real app, this would fetch the user's specific quiz attempts.
    return getUserQuizzes(studentEmail);
  }
);

const getCoursesTool = ai.defineTool(
  {
    name: 'getStudentCourses',
    description: "Get a list of courses the student is enrolled in.",
    inputSchema: z.object({ studentEmail: z.string() }),
     outputSchema: z.array(
      z.object({
        title: z.string(),
        category: z.string(),
        instructor: z.string(),
      })
    ),
  },
  async ({ studentEmail }) => {
    return getUserCourses(studentEmail);
  }
);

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
    tools: [getAssignmentsTool, getQuizzesTool, getCoursesTool],
    toolConfig: {
      // Force the model to use our tools if the user asks about their data.
      // This is particularly useful for a demo.
      mode: 'tool',
      // Pass the student's email to all tool calls automatically.
      toolChoice: studentInfo?.email ? {
        auto: {
          forcedFunctionArgs: [{ studentEmail: studentInfo.email }],
        }
      } : 'auto',
    },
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
