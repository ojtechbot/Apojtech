
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import type { Assignment, Course, Quiz } from "@/lib/types";

export async function getUserAssignments(studentEmail: string) {
  if (!studentEmail) return [];
  
  const q = query(collection(db, "assignments"), where("studentEmail", "==", studentEmail));
  const querySnapshot = await getDocs(q);
  
  const assignments: Pick<Assignment, 'title' | 'courseName' | 'status' | 'grade'>[] = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data() as Assignment;
    assignments.push({
      title: data.title,
      courseName: data.courseName,
      status: data.status,
      grade: data.grade,
    });
  });

  return assignments;
}

export async function getUserQuizzes(studentEmail: string) {
    if (!studentEmail) return [];

    // In a real application, you would query a "quizAttempts" collection
    // where each document links a user, a quiz, and a score.
    // For this demo, we'll return all quizzes and assume the user has access to them,
    // but we can't show a specific score.
    const q = query(collection(db, "quizzes"));
    const querySnapshot = await getDocs(q);

    const quizzes: Partial<Quiz & { score?: string }>[] = [];
    querySnapshot.forEach((doc) => {
        const data = doc.data() as Quiz;
        quizzes.push({
            title: data.title,
            courseName: data.courseName,
            score: "Not tracked yet" // Placeholder
        });
    });

    return quizzes;
}

export async function getUserCourses(studentEmail: string) {
    if (!studentEmail) return [];

    // Similar to quizzes, real enrollment would be in a separate collection.
    // For this demo, we can check if the user has any assignments for a course
    // to determine "enrollment".
    const assignments = await getUserAssignments(studentEmail);
    const courseNames = [...new Set(assignments.map(a => a.courseName))];

    if (courseNames.length === 0) return [];
    
    const q = query(collection(db, "courses"), where("title", "in", courseNames));
    const querySnapshot = await getDocs(q);

    const courses: Pick<Course, 'title' | 'category' | 'instructor'>[] = [];
    querySnapshot.forEach((doc) => {
        const data = doc.data() as Course;
        courses.push({
            title: data.title,
            category: data.category,
            instructor: data.instructor,
        });
    });

    return courses;
}
