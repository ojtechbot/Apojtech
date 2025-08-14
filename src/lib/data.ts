

export type Course = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorAvatar: string;
  duration: string;
  category: string;
  image: string;
  syllabus: string;
  schedule: { day: string; time: string; topic: string }[];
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
};

export type Achievement = {
    id: string;
    title: string;
    description: string;
    points: number;
};

export type Testimonial = {
    id: string;
    name: string;
    avatar: string;
    course: string;
    content: string;
};

export type Payment = {
    id: string;
    studentName: string;
    studentEmail: string;
    plan: 'Personal' | 'General';
    transactionId: string;
    status: 'Pending' | 'Confirmed';
    date: string;
}


export const courses: Course[] = [
  {
    id: "web-development-mastery",
    title: "Full-Stack Web Development Mastery",
    description: "A comprehensive course covering everything from HTML/CSS to advanced Next.js and AI integration. Become a job-ready developer.",
    instructor: "Pomari Osain Justin",
    instructorAvatar: "https://i.pravatar.cc/150?u=pomari-osain-justin",
    duration: "12 Weeks",
    category: "Web Development",
    image: "https://placehold.co/800x450.png",
    schedule: [
      { day: "Daily", time: "9:00 AM (Morning Session)", topic: "Interactive Lessons & Projects" },
      { day: "Daily", time: "9:00 PM (Evening Session)", topic: "Review & Q&A" },
      { day: "Weekends", time: "Flexible", topic: "Project Work & Mentorship" },
    ],
    syllabus: `
# Full-Stack Web Development Mastery

## Course Description
This course is your one-stop shop to becoming a full-stack web developer. We'll cover the entire development lifecycle, from foundational HTML and CSS to building complex, AI-powered applications with Next.js. All classes are held in our exclusive WhatsApp group.

**Join the class discussion here:** [https://chat.whatsapp.com/JVWFmjINjEY5zzxCEVBJSU?mode=ac_t](https://chat.whatsapp.com/JVWFmjINjEY5zzxCEVBJSU?mode=ac_t)

## Schedule
Our classes are designed to be flexible for everyone. We have two main sessions every day (Lagos, Nigeria Time - WAT):
- **Morning Session:** 9:00 AM
- **Evening Session:** 9:00 PM

## Modules Overview

### Part 1: The Foundations (Weeks 1-3)
- **HTML5 & CSS3**: From basics to advanced layouts with Flexbox and Grid.
- **JavaScript Deep Dive**: ES6+ features, DOM manipulation, and asynchronous programming.

### Part 2: Frontend Development with React & Next.js (Weeks 4-8)
- **React Fundamentals**: Components, state, props, and hooks.
- **Next.js 14**: Mastering the App Router, Server Components, and data fetching strategies.
- **Styling**: Using Tailwind CSS for utility-first design.
- **UI/UX Principles**: Creating beautiful and intuitive user interfaces.

### Part 3: Backend & AI Integration (Weeks 9-12)
- **API Development**: Creating robust API routes in Next.js.
- **Database Integration**: Connecting to databases like Firestore.
- **AI with Genkit**: Integrating Large Language Models (LLMs) to build smart features like chatbots and content generators.
- **Deployment**: Deploying your full-stack application to the world.
`,
  },
];

export const assignments: Assignment[] = [];

export const quizzes: Quiz[] = [];

export const achievements: Achievement[] = [];

export const testimonials: Testimonial[] = [];

export const payments: Payment[] = [];


export function getCourseById(id: string) {
  return courses.find((course) => course.id === id);
}

export function getAssignmentById(id: string) {
    return assignments.find((assignment) => assignment.id === id);
}

export function getQuizById(id: string) {
    return quizzes.find((quiz) => quiz.id === id);
}
