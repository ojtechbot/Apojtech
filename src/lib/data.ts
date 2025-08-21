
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
    image: "/images/HTML for Absolute Beginners.jpg",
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
    image: "/images/Advanced HTML5.jpg",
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
    image: "/images/CSS Fundamentals.jpg",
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
    image: "/images/Responsive Design with Tailwind CSS.jpg",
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
    image: "/images/JavaScript for Beginners.jpg",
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
    image: "/images/Introduction to React.jpg",
    schedule: [],
    lessons: []
  },
];

export const assignments: Assignment[] = [];

export const quizzes: Quiz[] = [
    {
        id: 'quiz-1',
        title: 'HTML Basics Quiz',
        courseName: 'HTML for Absolute Beginners',
        questions: [
            { text: 'What does HTML stand for?', answers: ['HyperText Markup Language', 'High-level Text Machine Language', 'Hyperlink and Text Markup Language', 'Home Tool Markup Language'], correctAnswer: 0 },
            { text: 'Which tag is used to define the most important heading?', answers: ['<h6>', '<heading>', '<h1>', '<head>'], correctAnswer: 2 },
            { text: 'What is the correct HTML element for inserting a line break?', answers: ['<break>', '<lb>', '<br>', '<lnbr>'], correctAnswer: 2 },
            { text: 'Which character is used to indicate an end tag?', answers: ['^', '/', '<', '*'], correctAnswer: 1 },
            { text: 'How can you make a numbered list?', answers: ['<ol>', '<ul>', '<dl>', '<list>'], correctAnswer: 0 },
        ]
    },
    {
        id: 'quiz-2',
        title: 'Advanced HTML5 Quiz',
        courseName: 'Advanced HTML5: Semantics & Accessibility',
        questions: [
            { text: 'Which HTML5 element is best for a self-contained composition like a blog post or news article?', answers: ['<section>', '<article>', '<aside>', '<details>'], correctAnswer: 1 },
            { text: 'What is the purpose of the `alt` attribute on an `<img>` tag?', answers: ['To provide a title for the image', 'To specify the image URL', 'To provide alternative text for screen readers', 'To style the image'], correctAnswer: 2 },
            { text: 'Which element is used to play video files?', answers: ['<media>', '<movie>', '<video>', '<audio>'], correctAnswer: 2 },
            { text: 'What does ARIA stand for in web accessibility?', answers: ['Accessible Rich Internet Applications', 'Advanced Responsive Internet Architecture', 'Automated Reading Interface API', 'Accessible Rich Interactive Audio'], correctAnswer: 0 },
            { text: 'The `<canvas>` element is used for:', answers: ['Playing video', 'Drawing graphics via scripting (usually JavaScript)', 'Displaying tabular data', 'Embedding external content'], correctAnswer: 1 },
        ]
    },
    {
        id: 'quiz-3',
        title: 'CSS Fundamentals Quiz',
        courseName: 'CSS Fundamentals: Styling Web Pages',
        questions: [
            { text: 'What does CSS stand for?', answers: ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'], correctAnswer: 1 },
            { text: 'Which property is used to change the background color?', answers: ['color', 'bgcolor', 'background-color', 'background'], correctAnswer: 2 },
            { text: 'Which CSS property controls the text size?', answers: ['font-style', 'text-size', 'font-size', 'text-style'], correctAnswer: 2 },
            { text: 'What is the correct syntax for referring to an external script called "xxx.css"?', answers: ['<link rel="stylesheet" type="text/css" href="xxx.css">', '<style src="xxx.css">', '<stylesheet>xxx.css</stylesheet>', '<link href="xxx.css">'], correctAnswer: 0 },
            { text: 'Which property is used to change the font of an element?', answers: ['font-weight', 'font-family', 'font-style', 'None of the above'], correctAnswer: 1 },
        ]
    },
    {
        id: 'quiz-4',
        title: 'Responsive Design & Tailwind CSS Quiz',
        courseName: 'Responsive Design with Tailwind CSS',
        questions: [
            { text: 'What is a "utility-first" CSS framework?', answers: ['A framework with pre-built components', 'A framework that provides low-level utility classes', 'A framework based on a grid system', 'A framework for creating CSS variables'], correctAnswer: 1 },
            { text: 'In Tailwind, what class would you use to make an element a flex container?', answers: ['container', 'flexbox', 'flex', 'display-flex'], correctAnswer: 2 },
            { text: 'How do you apply a class conditionally in Tailwind, for example, on hover?', answers: ['Using JavaScript', 'Using the `hover:` prefix (e.g., `hover:bg-blue-500`)', 'Using `@media` rules', 'It\'s not possible'], correctAnswer: 1 },
            { text: 'What does "responsive design" mean?', answers: ['The website responds quickly', 'The website design adapts to different screen sizes', 'The website has a lot of animations', 'The website uses a database'], correctAnswer: 1 },
            { text: 'Which class in Tailwind would you use for a medium-sized breakpoint?', answers: ['`m:`', '`medium:`', '`md:`', '`tablet:`'], correctAnswer: 2 },
        ]
    },
    {
        id: 'quiz-5',
        title: 'JavaScript for Beginners Quiz',
        courseName: 'JavaScript for Beginners',
        questions: [
            { text: 'Inside which HTML element do we put the JavaScript?', answers: ['<js>', '<javascript>', '<scripting>', '<script>'], correctAnswer: 3 },
            { text: 'What is the correct way to write a JavaScript array?', answers: ['var colors = (1:"red", 2:"green")', 'var colors = ["red", "green"]', 'var colors = "red", "green"', 'var colors = 1 = ("red"), 2 = ("green")'], correctAnswer: 1 },
            { text: 'How do you call a function named "myFunction"?', answers: ['call function myFunction()', 'call myFunction()', 'myFunction()', 'execute myFunction()'], correctAnswer: 2 },
            { text: 'How do you write an IF statement in JavaScript?', answers: ['if i = 5 then', 'if (i == 5)', 'if i == 5', 'if i = 5'], correctAnswer: 1 },
            { text: 'How can you add a comment in JavaScript?', answers: ['//This is a comment', '<!--This is a comment-->', '\'This is a comment'], correctAnswer: 0 },
        ]
    },
    {
        id: 'quiz-6',
        title: 'Introduction to React Quiz',
        courseName: 'Introduction to React',
        questions: [
            { text: 'What is React?', answers: ['A JavaScript library for building user interfaces', 'A full-fledged framework', 'A server-side language', 'A database'], correctAnswer: 0 },
            { text: 'What is JSX?', answers: ['JavaScript XML', 'JavaScript Extension', 'JSON Syntax Extension', 'A different programming language'], correctAnswer: 0 },
            { text: 'How do you pass data to a child component?', answers: ['Through state', 'Through props', 'Through methods', 'Through Redux'], correctAnswer: 1 },
            { text: 'What is the virtual DOM?', answers: ['A direct representation of the actual DOM', 'A copy of the DOM kept in memory for reconciliation', 'A server-side DOM', 'A special type of component'], correctAnswer: 1 },
            { text: 'Which hook is used to manage state in a functional component?', answers: ['useState', 'useEffect', 'useContext', 'useReducer'], correctAnswer: 0 },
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
