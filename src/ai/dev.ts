import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-course-content.ts';
import '@/ai/flows/grade-assignment-flow.ts';
import '@/ai/flows/tutor-chat-flow.ts';
import '@/ai/flows/generate-project-readme-flow.ts';
