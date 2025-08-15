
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
  {
    id: "javascript-essentials",
    title: "JavaScript Essentials: From Zero to Hero",
    description: "Master the fundamentals of JavaScript, the most popular programming language on the web. This course is perfect for beginners.",
    instructor: "Jane Doe",
    instructorAvatar: "https://i.pravatar.cc/150?u=jane-doe",
    duration: "4 Weeks",
    category: "Web Development",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: [
        { id: 'js-1', title: 'Introduction to JavaScript', type: 'text', content: 'Learn the basics of JavaScript.' },
        { id: 'js-2', title: 'Variables and Data Types', type: 'video', content: 'https://www.youtube.com/embed/videoseries?list=PL4-IK0AVhVjM0xE0K2uZRvsM7LkIhsB5M' }
    ]
  },
  {
    id: "python-for-everybody",
    title: "Python for Everybody",
    description: "A beginner-friendly introduction to Python programming. Learn to write programs, automate tasks, and analyze data.",
    instructor: "John Smith",
    instructorAvatar: "https://i.pravatar.cc/150?u=john-smith",
    duration: "6 Weeks",
    category: "Programming",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: [
        { id: 'py-1', title: 'Why Program?', type: 'text', content: 'An introduction to programming concepts using Python.' }
    ]
  },
  {
    id: "data-science-bootcamp",
    title: "Data Science Bootcamp",
    description: "Learn the essential skills for a career in data science, including data analysis, visualization, and machine learning.",
    instructor: "Emily White",
    instructorAvatar: "https://i.pravatar.cc/150?u=emily-white",
    duration: "10 Weeks",
    category: "Data Science",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "react-the-complete-guide",
    title: "React - The Complete Guide (incl Hooks, React Router, Redux)",
    description: "Dive deep into React.js and learn how to build powerful, interactive web applications from scratch.",
    instructor: "Michael Green",
    instructorAvatar: "https://i.pravatar.cc/150?u=michael-green",
    duration: "8 Weeks",
    category: "Web Development",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "ui-ux-design-fundamentals",
    title: "UI/UX Design Fundamentals",
    description: "Learn the principles of user interface and user experience design to create beautiful and intuitive digital products.",
    instructor: "Sarah Brown",
    instructorAvatar: "https://i.pravatar.cc/150?u=sarah-brown",
    duration: "5 Weeks",
    category: "Design",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "digital-marketing-specialization",
    title: "Digital Marketing Specialization",
    description: "Master digital marketing channels like SEO, social media, content marketing, and analytics to grow your business.",
    instructor: "David Black",
    instructorAvatar: "https://i.pravatar.cc/150?u=david-black",
    duration: "7 Weeks",
    category: "Marketing",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "machine-learning-a-z",
    title: "Machine Learning A-Z: AI, Python & R",
    description: "Learn to create Machine Learning algorithms in Python and R from two Data Science experts.",
    instructor: "Chris Blue",
    instructorAvatar: "https://i.pravatar.cc/150?u=chris-blue",
    duration: "14 Weeks",
    category: "Data Science",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "graphic-design-masterclass",
    title: "Graphic Design Masterclass - Learn GREAT Design",
    description: "The ultimate graphic design course which covers Photoshop, Illustrator, InDesign, design theory, branding and logo design.",
    instructor: "Laura Pink",
    instructorAvatar: "https://i.pravatar.cc/150?u=laura-pink",
    duration: "6 Weeks",
    category: "Design",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "ios-app-development",
    title: "iOS & Swift - The Complete iOS App Development Bootcamp",
    description: "From beginner to iOS app developer with just one course. You'll learn Swift, SwiftUI, ARKit, and more.",
    instructor: "Angela Yu",
    instructorAvatar: "https://i.pravatar.cc/150?u=angela-yu",
    duration: "10 Weeks",
    category: "Mobile Development",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "creative-writing-course",
    title: "Creative Writing: The Craft of Plot",
    description: "Learn how to structure your story, create compelling characters, and write a page-turning plot.",
    instructor: "Robert King",
    instructorAvatar: "https://i.pravatar.cc/150?u=robert-king",
    duration: "4 Weeks",
    category: "Writing",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "financial-markets-intro",
    title: "Introduction to Financial Markets",
    description: "Learn about the world of finance, including stocks, bonds, and other investment products.",
    instructor: "Anna Gold",
    instructorAvatar: "https://i.pravatar.cc/150?u=anna-gold",
    duration: "3 Weeks",
    category: "Finance",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "photography-masterclass",
    title: "Photography Masterclass: A Complete Guide",
    description: "Learn how to take amazing photos with any camera. Master composition, lighting, and editing.",
    instructor: "Peter Silver",
    instructorAvatar: "https://i.pravatar.cc/150?u=peter-silver",
    duration: "5 Weeks",
    category: "Photography",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "public-speaking-essentials",
    title: "Public Speaking Essentials",
    description: "Learn how to deliver compelling presentations, overcome stage fright, and communicate with confidence.",
    instructor: "Grace Reed",
    instructorAvatar: "https://i.pravatar.cc/150?u=grace-reed",
    duration: "2 Weeks",
    category: "Personal Development",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "aws-certified-solutions-architect",
    title: "AWS Certified Solutions Architect - Associate",
    description: "Prepare for the AWS Certified Solutions Architect - Associate exam with this comprehensive course.",
    instructor: "Frank Cloud",
    instructorAvatar: "https://i.pravatar.cc/150?u=frank-cloud",
    duration: "8 Weeks",
    category: "IT & Software",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "learn-to-code-with-ruby",
    title: "Learn to Code with Ruby",
    description: "A gentle introduction to programming with the Ruby language. Perfect for complete beginners.",
    instructor: "Nancy Stone",
    instructorAvatar: "https://i.pravatar.cc/150?u=nancy-stone",
    duration: "4 Weeks",
    category: "Programming",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "introduction-to-psychology",
    title: "Introduction to Psychology",
    description: "Explore the fascinating science of the mind and behavior, from cognitive processes to social interactions.",
    instructor: "Dr. Mindy",
    instructorAvatar: "https://i.pravatar.cc/150?u=dr-mindy",
    duration: "6 Weeks",
    category: "Humanities",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "project-management-professional",
    title: "Project Management Professional (PMP) Prep",
    description: "Prepare for the PMP exam with this course covering all the knowledge areas and process groups.",
    instructor: "Henry Chart",
    instructorAvatar: "https://i.pravatar.cc/150?u=henry-chart",
    duration: "5 Weeks",
    category: "Business",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "blender-3d-modeling",
    title: "Complete Blender Creator: Learn 3D Modelling for Beginners",
    description: "Use Blender to create beautiful 3D models for video games, 3D printing, house design etc. No prior knowledge required.",
    instructor: "Gavin West",
    instructorAvatar: "https://i.pravatar.cc/150?u=gavin-west",
    duration: "9 Weeks",
    category: "Design",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "ethical-hacking-fundamentals",
    title: "Learn Ethical Hacking From Scratch",
    description: "Become an ethical hacker that can hack computer systems like black hat hackers and secure them like security experts.",
    instructor: "Zaid Sabih",
    instructorAvatar: "https://i.pravatar.cc/150?u=zaid-sabih",
    duration: "11 Weeks",
    category: "IT & Software",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
  },
  {
    id: "music-theory-comprehensive",
    title: "Music Theory Comprehensive: Parts 1, 2, & 3",
    description: "Learn music theory from the ground up. This course is for musicians of all levels.",
    instructor: "Jason Allen",
    instructorAvatar: "https://i.pravatar.cc/150?u=jason-allen",
    duration: "7 Weeks",
    category: "Music",
    image: "https://placehold.co/600x400.png",
    schedule: [],
    lessons: []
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
