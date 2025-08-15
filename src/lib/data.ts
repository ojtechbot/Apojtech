

export type Lesson = {
  id: string;
  title: string;
  type: 'text' | 'video' | 'pdf';
  content: string; // URL for video/pdf, markdown for text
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

export type EditorRequest = {
    id: string;
    studentName: string;
    studentEmail: string;
    transactionId: string;
    status: 'Pending' | 'Approved' | 'Rejected';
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
    image: "https://placehold.co/600x400.png",
    schedule: [
      { day: "Daily", time: "9:00 AM (Morning Session)", topic: "Interactive Lessons & Projects" },
      { day: "Daily", time: "9:00 PM (Evening Session)", topic: "Review & Q&A" },
      { day: "Weekends", time: "Flexible", topic: "Project Work & Mentorship" },
    ],
    lessons: [
        {
            id: 'lesson-1',
            title: 'Welcome & Course Overview',
            type: 'text',
            content: `
# Welcome to Full-Stack Web Development Mastery!

## Course Description
This course is your one-stop shop to becoming a full-stack web developer. We'll cover the entire development lifecycle, from foundational HTML and CSS to building complex, AI-powered applications with Next.js. All classes are held in our exclusive WhatsApp group.

**Join the class discussion here:** [https://chat.whatsapp.com/JVWFmjINjEY5zzxCEVBJSU?mode=ac_t](https://chat.whatsapp.com/JVWFmjINjEY5zzxCEVBJSU?mode=ac_t)

## Schedule
Our classes are designed to be flexible for everyone. We have two main sessions every day (Lagos, Nigeria Time - WAT):
- **Morning Session:** 9:00 AM
- **Evening Session:** 9:00 PM
`
        },
        {
            id: 'lesson-2',
            title: 'Introduction to React & Next.js',
            type: 'video',
            content: 'https://www.youtube.com/embed/_6_kC3u4o84' // Placeholder video
        },
        {
            id: 'lesson-3',
            title: 'Styling with Tailwind CSS',
            type: 'pdf',
            content: 'https://www.tutorialspoint.com/tailwind_css/tailwind_css_tutorial.pdf' // Placeholder PDF
        },
        {
            id: 'lesson-4',
            title: 'Backend & AI Integration',
            type: 'text',
            content: `
### Part 3: Backend & AI Integration (Weeks 9-12)
- **API Development**: Creating robust API routes in Next.js.
- **Database Integration**: Connecting to databases like Firestore.
- **AI with Genkit**: Integrating Large Language Models (LLMs) to build smart features like chatbots and content generators.
- **Deployment**: Deploying your full-stack application to the world.
`
        }
    ],
  },
];

export const assignments: Assignment[] = [];

export const quizzes: Quiz[] = [
    {
        id: 'quiz-1',
        title: 'React & Next.js Fundamentals',
        courseName: 'Full-Stack Web Development Mastery',
        questions: [
            {
                text: 'What is JSX?',
                answers: ['A JavaScript syntax extension', 'A CSS preprocessor', 'A database query language', 'A templating engine'],
                correctAnswer: 0
            },
            {
                text: 'Which hook is used to manage state in a functional component?',
                answers: ['useEffect', 'useState', 'useContext', 'useReducer'],
                correctAnswer: 1
            },
            {
                text: 'What is the primary advantage of Next.js over create-react-app?',
                answers: ['Built-in CSS support', 'Easier state management', 'Server-side rendering and static site generation', 'A larger component library'],
                correctAnswer: 2
            }
        ]
    }
];

export const achievements: Achievement[] = [];

export const testimonials: Testimonial[] = [];

export const payments: Payment[] = [];

export const editorRequests: EditorRequest[] = [
    {
        id: 'req-1',
        studentName: 'Jane Doe',
        studentEmail: 'jane.doe@example.com',
        transactionId: 'TXN12345ABC',
        status: 'Pending',
        date: '2024-07-29'
    },
    {
        id: 'req-2',
        studentName: 'John Smith',
        studentEmail: 'john.smith@example.com',
        transactionId: 'TXN67890DEF',
        status: 'Approved',
        date: '2024-07-28'
    },
    {
        id: 'req-3',
        studentName: 'Emily White',
        studentEmail: 'emily.white@example.com',
        transactionId: 'TXN54321GHI',
        status: 'Rejected',
        date: '2024-07-27'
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
