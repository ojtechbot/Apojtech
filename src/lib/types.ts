
import type { Timestamp } from "firebase/firestore";

export type Lesson = {
  id: string;
  title: string;
  type: 'text' | 'video' | 'pdf';
  content: string; 
  audioUrl?: string; // Add optional audioUrl
};

export type Course = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorAvatar: string;
  duration: string;
  category: string;
  image: string;
  lessons: Lesson[];
  schedule: { day: string; time: string; topic: string }[];
  createdAt: any;
};

export type Assignment = {
    id: string;
    title: string;
    description: string;
    courseName: string;
    dueDate: string;
    status: "Not Submitted" | "Submitted" | "Graded";
    grade?: string;
    studentEmail?: string;
    createdAt: any;
};

export type Question = {
    text: string;
    answers: string[];
    correctAnswer: number;
};

export type Quiz = {
    id: string;
    title: string;
    courseName: string;
    questions: Question[];
    createdAt: any;
};

export type Payment = {
    id: string;
    studentName: string;
    studentEmail: string;
    plan: 'Personal' | 'General';
    transactionId: string;
    status: 'Pending' | 'Confirmed';
    createdAt: Timestamp;
}
