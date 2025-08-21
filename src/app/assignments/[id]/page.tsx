
import { getAssignmentById, assignments } from "@/lib/data";
import { notFound } from "next/navigation";
import { AssignmentClientPage } from "./assignment-client-page";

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

  // The interactive parts of the page are moved to a Client Component.
  return <AssignmentClientPage assignment={assignment} />;
}
