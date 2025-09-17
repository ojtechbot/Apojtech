
import { notFound } from "next/navigation";
import { EditCourseForm } from "./edit-course-form";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import type { Course } from "@/lib/types";

// This component is now fully server-side for data fetching.
export default async function EditCoursePage({ params }: { params: { id: string } }) {
  const { id } = params;

  const getCourse = async (courseId: string): Promise<Course | null> => {
    try {
        const docRef = doc(db, "courses", courseId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Course;
        }
        return null;
    } catch (error) {
        console.error("Error fetching course:", error);
        return null;
    }
  }

  const course = await getCourse(id);

  if (!course) {
    notFound();
  }

  return <EditCourseForm course={course} />;
}

    