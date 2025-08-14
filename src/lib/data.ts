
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
};

export const courses: Course[] = [
  {
    id: "nextjs-fundamentals",
    title: "Next.js 14 Fundamentals",
    description: "Learn the fundamentals of Next.js and the App Router to build modern web applications.",
    instructor: "Jane Doe",
    instructorAvatar: "https://i.pravatar.cc/150?u=jane-doe",
    duration: "6 Weeks",
    category: "Web Development",
    image: "https://placehold.co/800x450.png",
    schedule: [
      { day: "Monday", time: "10:00 AM - 12:00 PM", topic: "Introduction to Next.js" },
      { day: "Wednesday", time: "10:00 AM - 12:00 PM", topic: "Routing and Layouts" },
      { day: "Friday", time: "10:00 AM - 12:00 PM", topic: "Data Fetching" },
    ],
    syllabus: `
# Next.js 14 Fundamentals

## Course Description
This course provides a comprehensive introduction to Next.js 14, focusing on the App Router, Server Components, and best practices for building fast, scalable web applications.

## Week 1: Introduction to Next.js & React
- What is Next.js?
- Setting up your development environment
- Basic React concepts review
- Your first Next.js page

## Week 2: Routing with the App Router
- File-based routing explained
- Creating pages and layouts
- Dynamic routes and route groups
- Linking and navigation

## Week 3: Data Fetching & Rendering
- Server Components vs. Client Components
- Fetching data on the server
- Static vs. Dynamic rendering
- Loading UI and Streaming

## Week 4: Styling and UI
- Using CSS Modules and Tailwind CSS
- Building reusable components
- Integrating with component libraries like ShadCN/UI

## Week 5: API Routes & Server Actions
- Creating API endpoints
- Handling form submissions with Server Actions
- Data mutation and revalidation

## Week 6: Deployment and Optimization
- Building for production
- Deploying to Vercel
- Performance optimization techniques
- Final project showcase
`,
  },
  {
    id: "ai-integration-basics",
    title: "AI Integration for Beginners",
    description: "Discover how to integrate powerful AI features into your applications using modern tools.",
    instructor: "John Smith",
    instructorAvatar: "https://i.pravatar.cc/150?u=john-smith",
    duration: "4 Weeks",
    category: "AI & ML",
    image: "https://placehold.co/800x450.png",
    schedule: [
        { day: "Tuesday", time: "2:00 PM - 4:00 PM", topic: "AI Fundamentals" },
        { day: "Thursday", time: "2:00 PM - 4:00 PM", topic: "Working with LLMs" },
    ],
    syllabus: `
# AI Integration for Beginners

## Course Overview
This course is designed for developers who want to learn how to add AI capabilities to their projects without needing a PhD in machine learning. We'll cover the basics of using Large Language Models (LLMs) and other AI services.

| Week | Topic                       | Concepts Covered                                  |
|------|-----------------------------|---------------------------------------------------|
| 1    | **AI Fundamentals**         | What are LLMs?, API Keys, First API call        |
| 2    | **Building a Chatbot**      | Prompt Engineering, Context Management, UI        |
| 3    | **AI-Powered Features**     | Summarization, Classification, Data Extraction    |
| 4    | **Deploying AI Apps**       | Serverless functions, Security, Cost Management |

## Tools We'll Use
- Genkit AI
- Next.js
- Vercel AI SDK

Ready to build the future? Let's get started!
`,
  },
  {
    id: "advanced-typescript",
    title: "Advanced TypeScript",
    description: "Master TypeScript with advanced concepts like generics, decorators, and mapped types.",
    instructor: "Emily White",
    instructorAvatar: "https://i.pravatar.cc/150?u=emily-white",
    duration: "8 Weeks",
    category: "Programming",
    image: "https://placehold.co/800x450.png",
    schedule: [
        { day: "Monday", time: "1:00 PM - 3:00 PM", topic: "Generics Deep Dive" },
        { day: "Wednesday", time: "1:00 PM - 3:00 PM", topic: "Advanced Types" },
    ],
    syllabus: `
# Advanced TypeScript

## Course Outline
This course will take your TypeScript skills to the next level. We assume you are already comfortable with the basics of TypeScript.

### Part 1: Advanced Types
- Mapped Types
- Conditional Types
- Template Literal Types

### Part 2: Generics
- Generic Constraints
- Generic Classes and Interfaces
- Using Generics with Functions

### Part 3: Decorators & Metaprogramming
- Class Decorators
- Method and Property Decorators
- Reflect Metadata

### Part 4: Real-world Patterns
- Building type-safe libraries
- Advanced inference techniques
- Integrating with frameworks
`,
  },
    {
    id: "graphic-design-mastery",
    title: "Graphic Design Mastery",
    description: "From fundamentals to advanced techniques, become a master of visual communication.",
    instructor: "Chris Green",
    instructorAvatar: "https://i.pravatar.cc/150?u=chris-green",
    duration: "10 Weeks",
    category: "Design",
    image: "https://placehold.co/800x450.png",
    schedule: [
        { day: "Tuesday", time: "6:00 PM - 8:00 PM", topic: "Color Theory" },
        { day: "Thursday", time: "6:00 PM - 8:00 PM", topic: "Typography" },
    ],
    syllabus: `
# Graphic Design Mastery

## Course Summary
Learn the principles of graphic design and apply them to real-world projects.

- **Module 1**: The Core Principles of Design
- **Module 2**: Color Theory in Practice
- **Module 3**: Mastering Typography
- **Module 4**: Layout and Composition
- **Module 5**: Branding and Identity Design
- **Module 6**: Portfolio Project
`,
  },
];

export const assignments: Assignment[] = [
    {
        id: "nextjs-final-project",
        title: "Next.js Final Project",
        description: "Build a full-stack application using the concepts learned in the Next.js Fundamentals course. The project should include multiple pages, data fetching, and a form submission.",
        courseName: "Next.js 14 Fundamentals",
        dueDate: "2024-09-15",
        status: "Not Submitted",
    },
    {
        id: "ai-chatbot",
        title: "Build an AI Chatbot",
        description: "Create a simple chatbot application that uses an LLM to respond to user queries. The focus is on prompt engineering and state management.",
        courseName: "AI Integration for Beginners",
        dueDate: "2024-09-20",
        status: "Submitted",
    },
    {
        id: "ts-library",
        title: "TypeScript Utility Library",
        description: "Develop a small, type-safe utility library using advanced TypeScript features like generics and conditional types. The library should be well-documented.",
        courseName: "Advanced TypeScript",
        dueDate: "2024-09-10",
        status: "Graded",
        grade: "95/100",
    },
];

export function getCourseById(id: string) {
  return courses.find((course) => course.id === id);
}

export function getAssignmentById(id: string) {
    return assignments.find((assignment) => assignment.id === id);
}
