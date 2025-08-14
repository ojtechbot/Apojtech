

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
    icon: React.ComponentType<{ className?: string }>;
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
    id: "intro-to-html",
    title: "Introduction to HTML: Build Your First Web Page",
    description: "A deep dive into the core language of the web. Learn everything from basic tags to advanced forms and accessibility to build solid, structured websites.",
    instructor: "Alex Peterson",
    instructorAvatar: "https://i.pravatar.cc/150?u=alex-peterson",
    duration: "5 Weeks",
    category: "Web Development",
    image: "https://placehold.co/800x450.png",
    schedule: [
      { day: "Tuesday", time: "11:00 AM - 1:00 PM", topic: "HTML Basics" },
      { day: "Thursday", time: "11:00 AM - 1:00 PM", topic: "Structuring Content" },
    ],
    syllabus: `
# Introduction to HTML: Build Your First Web Page

## Course Description
This course is a comprehensive, beginner-friendly guide to HTML (HyperText Markup Language). You will learn how to structure web pages, from the ground up. By the end of this course, you'll be able to create well-formed, semantic, and accessible web pages.

---

## Week 1: The Absolute Basics
- **What is HTML?**: Understanding its role in web development.
- **Anatomy of an HTML Element**: Tags, attributes, and content.
- **Your First HTML Page**: The basic document structure (\`<!DOCTYPE html>\`, \`<html>\`, \`head\`, \`body\`).
- **Headings & Paragraphs**: Structuring text with \`<h1>\`-\`<h6>\` and \`<p>\`.
- **Text Formatting**: Using \`<strong>\`, \`<em>\`, \`<b>\`, and \`<i>\`.

| Topic                          | Element(s)                                    |
| ------------------------------ | --------------------------------------------- |
| Document Structure             | \`<!DOCTYPE>\`, \`<html>\`, \`<head>\`, \`<body>\` |
| Metadata                       | \`<title>\`, \`<meta>\`, \`<link>\`                |
| Text Content                   | \`<h1>\`-\`<h6>\`, \`<p>\`, \`<span>\`             |

---

## Week 2: Lists, Links, and Images
- **Ordered & Unordered Lists**: Creating lists with \`<ul>\`, \`<ol>\`, and \`<li>\`.
- **Hyperlinks**: Connecting pages with the \`<a>\` tag and its attributes (\`href\`, \`target\`).
- **Embedding Images**: Displaying images using the \`<img>\` tag and the crucial \`src\` and \`alt\` attributes.
- **File Paths**: Understanding relative vs. absolute paths.

---

## Week 3: Structuring Content with Semantic HTML
- **Why Semantics Matter**: The importance of using the right tag for the right job for SEO and accessibility.
- **Layout Elements**: Structuring your page with \`<header>\`, \`<footer>\`, \`<nav>\`, \`<main>\`, \`<article>\`, and \`<section>\`.
- **The Generic Containers**: When and how to use \`<div>\` and \`<span>\`.
- **Figures & Captions**: Using \`<figure>\` and \`<figcaption>\` for images and diagrams.

---

## Week 4: Tables and Forms
- **Creating Tables**: Structuring data with \`<table>\`, \`<tr>\`, \`<th>\`, \`<td>\`, \`<thead>\`, \`<tbody>\`, and \`<tfoot>\`.
- **Building Forms**: Creating interactive forms with \`<form>\` and the \`action\` attribute.
- **Input Types**: Exploring various \`<input>\` types (\`text\`, \`password\`, \`email\`, \`checkbox\`, \`radio\`, \`submit\`).
- **Labels & Text Areas**: Using \`<label>\` for accessibility and \`<textarea>\` for multi-line input.

---

## Week 5: Multimedia and Accessibility
- **Embedding Audio & Video**: Using the \`<audio>\` and \`<video>\` elements with controls.
- **Accessibility (a11y)**: Introduction to ARIA roles and making your HTML accessible to all users.
- **HTML Validation**: How to check your code for errors and best practices.
- **Final Project**: Combine everything you've learned to build a multi-page personal portfolio website.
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

export const quizzes: Quiz[] = [
    {
        id: "nextjs-basics",
        title: "Next.js Basics Quiz",
        courseName: "Next.js 14 Fundamentals",
        questions: [
            {
                text: "What is the primary feature of the App Router in Next.js 14?",
                answers: ["File-based routing", "Component-based routing", "API-only routing", "It does not handle routing"],
                correctAnswer: 0,
            },
            {
                text: "Which component type is recommended for fetching data in Next.js?",
                answers: ["Client Components", "Server Components", "Both are equal", "Neither, use API Routes"],
                correctAnswer: 1,
            },
            {
                text: "How do you create a dynamic route in the App Router?",
                answers: ["Using `[slug].js`", "Using `(slug).js`", "Using `{slug}.js`", "Using `pages/api/[slug].js`"],
                correctAnswer: 0,
            },
        ],
    },
    {
        id: "ai-fundamentals",
        title: "AI Fundamentals Quiz",
        courseName: "AI Integration for Beginners",
        questions: [
            {
                text: "What does LLM stand for?",
                answers: ["Large Learning Model", "Long Language Model", "Large Language Model", "Low Latency Model"],
                correctAnswer: 2,
            },
            {
                text: "What is 'prompt engineering'?",
                answers: ["A type of hardware for AI", "The process of designing effective inputs for an LLM", "A new JavaScript framework", "A database for AI"],
                correctAnswer: 1,
            }
        ],
    }
];

export const achievements = [
    {
        id: "first-quiz",
        title: "Quiz Novice",
        description: "Completed your first quiz.",
        points: 10,
    },
    {
        id: "perfect-score",
        title: "Perfectionist",
        description: "Achieved a perfect score on a quiz.",
        points: 50,
    },
    {
        id: "first-code-save",
        title: "Code Saver",
        description: "Saved your first snippet in the Playground.",
        points: 20,
    },
     {
        id: "course-complete",
        title: "Graduate",
        description: "Completed your first course.",
        points: 100,
    }
]

export const testimonials: Testimonial[] = [
    {
        id: "1",
        name: "Sarah L.",
        avatar: "https://i.pravatar.cc/150?u=sarah-l",
        course: "Next.js 14 Fundamentals",
        content: "This was the best Next.js course I've taken! The explanations were clear and the projects were very practical. Highly recommended for anyone wanting to get up to speed with the App Router."
    },
    {
        id: "2",
        name: "Mike T.",
        avatar: "https://i.pravatar.cc/150?u=mike-t",
        course: "AI Integration for Beginners",
        content: "I never thought I could add AI to my apps this easily. The Genkit examples were fantastic and I built my first AI-powered feature in just a weekend. A++ course!"
    },
    {
        id: "3",
        name: "Jessica P.",
        avatar: "https://i.pravatar.cc/150?u=jessica-p",
        course: "Advanced TypeScript",
        content: "Finally, a TypeScript course that goes beyond the basics. The sections on generics and conditional types blew my mind. My code has never been more type-safe. Thank you!"
    },
     {
        id: "4",
        name: "David C.",
        avatar: "https://i.pravatar.cc/150?u=david-c",
        course: "Graphic Design Mastery",
        content: "The instructor has a real talent for breaking down complex design principles. I feel so much more confident in my design skills after completing this mastery course."
    }
]

export const payments: Payment[] = [
    {
        id: '1',
        studentName: 'John Doe',
        studentEmail: 'john@example.com',
        plan: 'Personal',
        transactionId: 'TX123456789',
        status: 'Confirmed',
        date: '2024-07-28'
    },
    {
        id: '2',
        studentName: 'Jane Smith',
        studentEmail: 'jane@example.com',
        plan: 'General',
        transactionId: 'TX987654321',
        status: 'Pending',
        date: '2024-07-29'
    }
];


export function getCourseById(id: string) {
  return courses.find((course) => course.id === id);
}

export function getAssignmentById(id: string) {
    return assignments.find((assignment) => assignment.id === id);
}

export function getQuizById(id: string) {
    return quizzes.find((quiz) => quiz.id === id);
}
