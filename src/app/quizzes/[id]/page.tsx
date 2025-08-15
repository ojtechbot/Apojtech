
import { getQuizById, quizzes } from "@/lib/data";
import { notFound } from "next/navigation";
import { QuizClientPage } from "./quiz-client-page";

// This function is required for static export with dynamic routes.
// It tells Next.js which pages to pre-render at build time.
export async function generateStaticParams() {
  return quizzes.map((quiz) => ({
    id: quiz.id,
  }));
}

// This is now a Server Component, responsible for data fetching.
export default function QuizPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const quiz = getQuizById(id);

  if (!quiz) {
    // If the quiz is not found, show the not found page.
    notFound();
  }

  // The interactive parts of the page are in the Client Component.
  return <QuizClientPage quiz={quiz} />;
}
