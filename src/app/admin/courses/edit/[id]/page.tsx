
import { getCourseById, courses as allCourses } from "@/lib/data";
import { notFound } from "next/navigation";
import { EditCourseForm } from "./edit-course-form";

// This function is required for static export with dynamic routes.
// It tells Next.js which pages to pre-render at build time.
export async function generateStaticParams() {
  return allCourses.map((course) => ({
    id: course.id,
  }));
}

// This is now a Server Component, responsible for data fetching.
export default function EditCoursePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const course = getCourseById(id);

  if (!course) {
    // If the course is not found during the build or a server render, show the not found page.
    notFound();
  }

  // The interactive parts of the page are moved to a Client Component.
  return <EditCourseForm course={course} />;
}
