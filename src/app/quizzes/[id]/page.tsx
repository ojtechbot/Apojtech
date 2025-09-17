
import { notFound } from "next/navigation";
import { QuizClientPage } from "./quiz-client-page";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import type { Quiz } from "@/lib/types";

export async function generateStaticParams() {
  try {
    const quizzesSnapshot = await getDocs(collection(db, "quizzes"));
    return quizzesSnapshot.docs.map((doc) => ({
      id: doc.id,
    }));
  } catch (error) {
    console.error("Error generating static params for quizzes:", error);
    return [];
  }
}

async function getQuiz(id: string): Promise<Quiz | null> {
    try {
        const quizDoc = await getDoc(doc(db, "quizzes", id));
        if (quizDoc.exists()) {
            return { id: quizDoc.id, ...quizDoc.data() } as Quiz;
        }
        return null;
    } catch (error) {
        console.error("Error fetching quiz:", error);
        return null;
    }
}

// This is now a Server Component, responsible for data fetching.
export default async function QuizPage({ params }: { params: { id: string } }) {
  const { id } = params;
  const quiz = await getQuiz(id);

  if (!quiz) {
    // If the quiz is not found, show the not found page.
    notFound();
  }

  // The interactive parts of the page are in the Client Component.
  return <QuizClientPage quiz={quiz} />;
}
