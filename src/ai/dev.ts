'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-course-content.ts';
import '@/ai/flows/grade-assignment-flow.ts';
import '@/ai/flows/tutor-chat-flow.ts';
import '@/ai/flows/generate-project-readme-flow.ts';
import '@/ai/flows/create-course-from-content-flow.ts';
import '@/ai/flows/generate-avatar-flow.ts';
