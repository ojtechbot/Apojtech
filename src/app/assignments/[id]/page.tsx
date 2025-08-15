
import { getAssignmentById, assignments as allAssignments } from "@/lib/data";
import { notFound } from "next/navigation";
import { AssignmentClientPage } from "./assignment-client-page";

// This function is required for static export with dynamic routes.
// It tells Next.js which pages to pre-render at build time.
export async function generateStaticParams() {
  return allAssignments.map((assignment) => ({
    id: assignment.id,
  }));
}

// This is now a Server Component, responsible for data fetching.
export default function AssignmentPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const assignment = getAssignmentById(id);

  if (!assignment) {
    // If the assignment is not found during the build or a server render, show the not found page.
    notFound();
  }

  // The interactive parts of the page are moved to a Client Component.
  return <AssignmentClientPage assignment={assignment} />;
}
