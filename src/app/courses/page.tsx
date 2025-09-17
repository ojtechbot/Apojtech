
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Course } from "@/lib/types";
import { CourseList } from "./course-list";

async function getCourses(): Promise<Course[]> {
  try {
    const coursesQuery = query(collection(db, "courses"), orderBy("createdAt", "desc"));
    const coursesSnapshot = await getDocs(coursesQuery);
    const coursesData = coursesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Course);
    return coursesData;
  } catch (error) {
    console.error("Error fetching courses:", error);
    return [];
  }
}

export default async function CoursesPage() {
  const courses = await getCourses();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Courses
        </h1>
        <p className="text-muted-foreground">
          Browse our catalog of expert-led courses.
        </p>
      </div>

      <CourseList initialCourses={courses} />
    </div>
  );
}
