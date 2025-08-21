
import { getCourseById, courses } from "@/lib/data";
import { notFound } from "next/navigation";
import { CourseClientPage } from "./course-client-page";

export async function generateStaticParams() {
  return courses.map((course) => ({
    id: course.id,
  }));
}

export default function CourseDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const course = getCourseById(id);

  if (!course) {
    notFound();
  }
  
  return <CourseClientPage course={course} />;
}
