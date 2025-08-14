
"use server";

import {
  gradeAssignment,
  type GradeAssignmentInput,
  type GradeAssignmentOutput,
} from "@/ai/flows/grade-assignment-flow";

export async function gradeSubmission(
  values: GradeAssignmentInput
): Promise<{ result: GradeAssignmentOutput | null; error: string | null }> {
  try {
    const result = await gradeAssignment(values);
    return { result, error: null };
  } catch (e: any) {
    console.error("Grading error:", e);
    return {
      result: null,
      error: "An error occurred while grading the submission. Please try again.",
    };
  }
}
