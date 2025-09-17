
import { notFound } from "next/navigation";
import { AssignmentClientPage } from "./assignment-client-page";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import type { Assignment } from "@/lib/types";

async function getAssignment(id: string): Promise<Assignment | null> {
    try {
        const assignmentDoc = await getDoc(doc(db, "assignments", id));
        if (assignmentDoc.exists()) {
            return { id: assignmentDoc.id, ...assignmentDoc.data() } as Assignment;
        }
        return null;
    } catch (error) {
        console.error("Error fetching assignment:", error);
        return null;
    }
}

export default async function AssignmentPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const assignment = await getAssignment(id);

  if (!assignment) {
    notFound();
  }

  return <AssignmentClientPage assignment={assignment} />;
}

    