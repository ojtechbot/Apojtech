
import { getAssignmentById, assignments } from "@/lib/data";
import { notFound } from "next/navigation";
import { AssignmentClientPage } from "./assignment-client-page";
import type { Assignment } from "@/lib/data";

// This function is required for static export with dynamic routes.
// It tells Next.js which pages to pre-render at build time.
export async function generateStaticParams() {
  return assignments.map((assignment) => ({
    id: assignment.id,
  }));
}

// This is now a Server Component, responsible for data fetching.
export default function AssignmentPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const assignment = getAssignmentById(id);

  if (!assignment) {
    // If the assignment is not found, show the not found page.
    notFound();
  }

  // The interactive parts of the page are in the Client Component.
  return <AssignmentClientPage assignment={assignment} />;
}
