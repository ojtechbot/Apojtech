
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
    createdAt: any; // Firestore Timestamp
}


export const courses: Course[] = [
  {
    id: "html-for-beginners",
    title: "HTML for Absolute Beginners",
    description: "Start your web development journey here. This course covers all the essential HTML tags and concepts you need to build your first web pages from scratch.",
    instructor: "Pomari Osain Justin",
    instructorAvatar: "https://i.pravatar.cc/150?u=pomari-osain-justin",
    duration: "2 Weeks",
    category: "Frontend",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: [
      { id: 'html-beg-1', title: 'What is HTML?', type: 'text', content: 'HTML stands for HyperText Markup Language. It is the standard markup language for creating web pages.' },
      { id: 'html-beg-2', title: 'Basic Tags & Document Structure', type: 'text', content: 'Learn about tags like <html>, <head>, <body>, <h1>, and <p>.' },
      { id: 'html-beg-3', title: 'Lists and Tables', type: 'text', content: 'Learn how to structure content using lists (<ul>, <ol>) and tables.' },
      { id: 'html-beg-4', title: 'Forms and Inputs', type: 'text', content: 'Understand how to collect user data with forms and various input types.' },
    ],
  },
  {
    id: "advanced-html5",
    title: "Advanced HTML5: Semantics & Accessibility",
    description: "Go beyond the basics. Learn to write clean, semantic HTML5 and make your websites accessible to all users. A crucial skill for modern frontend developers.",
    instructor: "Pomari Osain Justin",
    instructorAvatar: "https://i.pravatar.cc/150?u=pomari-osain-justin",
    duration: "3 Weeks",
    category: "Frontend",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: [
      { id: 'html-adv-1', title: 'Semantic HTML', type: 'text', content: 'Use tags like <article>, <section>, <nav>, and <aside> to improve SEO and accessibility.' },
      { id: 'html-adv-2', title: 'Accessibility (a11y)', type: 'text', content: 'Learn about ARIA roles and how to make your websites usable for people with disabilities.' },
      { id: 'html-adv-3', title: 'Video and Audio Elements', type: 'text', content: 'Embed multimedia content directly into your web pages.' },
      { id: 'html-adv-4', title: 'Canvas API Basics', type: 'text', content: 'An introduction to drawing graphics on the fly with JavaScript and the <canvas> element.' },
    ],
  },
  {
    id: "css-fundamentals",
    title: "CSS Fundamentals: Styling Web Pages",
    description: "Bring your HTML to life with CSS. This course covers selectors, the box model, colors, typography, and the basics of layout.",
    instructor: "Jane Doe",
    instructorAvatar: "https://i.pravatar.cc/150?u=jane-doe",
    duration: "4 Weeks",
    category: "Frontend",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: [
        { id: 'css-1', title: 'Introduction to CSS', type: 'text', content: 'Learn how to apply styles to your HTML documents.' }
    ]
  },
  {
    id: "responsive-design-tailwind",
    title: "Responsive Design with Tailwind CSS",
    description: "Learn the utility-first approach to build modern, responsive web designs rapidly with Tailwind CSS. Say goodbye to writing custom CSS.",
    instructor: "John Smith",
    instructorAvatar: "https://i.pravatar.cc/150?u=john-smith",
    duration: "4 Weeks",
    category: "Frontend",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "javascript-for-beginners",
    title: "JavaScript for Beginners",
    description: "Make your websites interactive. This course introduces the core concepts of JavaScript, including variables, data types, functions, and DOM manipulation.",
    instructor: "Emily White",
    instructorAvatar: "https://i.pravatar.cc/150?u=emily-white",
    duration: "6 Weeks",
    category: "Frontend",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "react-introduction",
    title: "Introduction to React",
    description: "Learn the most popular JavaScript library for building user interfaces. Understand components, state, props, and the virtual DOM.",
    instructor: "Michael Green",
    instructorAvatar: "https://i.pravatar.cc/150?u=michael-green",
    duration: "5 Weeks",
    category: "Frontend",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
];

export const assignments: Assignment[] = [];

export const quizzes: Quiz[] = [
    {
        id: 'quiz-1',
        title: 'HTML Basics',
        courseName: 'HTML for Absolute Beginners',
        questions: [
            {
                text: 'What does HTML stand for?',
                answers: ['HyperText Markup Language', 'High-level Text Machine Language', 'Hyperlink and Text Markup Language', 'Home Tool Markup Language'],
                correctAnswer: 0
            },
            {
                text: 'Which tag is used to define the most important heading?',
                answers: ['<h6>', '<heading>', '<h1>', '<head>'],
                correctAnswer: 2
            },
            {
                text: 'What is the correct HTML element for inserting a line break?',
                answers: ['<break>', '<lb>', '<br>', '<lnbr>'],
                correctAnswer: 2
            }
        ]
    }
];

export const achievements: Achievement[] = [];

export const testimonials: Testimonial[] = [];

export const payments: Payment[] = [];

export const editorRequests: EditorRequest[] = [];


export function getCourseById(id: string) {
  return courses.find((course) => course.id === id);
}

export function getAssignmentById(id: string) {
    return assignments.find((assignment) => assignment.id === id);
}

export function getQuizById(id: string) {
    return quizzes.find((quiz) => quiz.id === id);
}
