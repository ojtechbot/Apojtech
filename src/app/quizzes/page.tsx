
"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, ClipboardCheck, Loader } from "lucide-react";
import type { Quiz } from "@/lib/types";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useState, useEffect } from "react";

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "quizzes"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const quizzesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Quiz);
      setQuizzes(quizzesData);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching quizzes:", error);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Quizzes
        </h1>
        <p className="text-muted-foreground">
          Test your knowledge with these quizzes.
        </p>
      </div>
      {isLoading ? (
         <div className="flex justify-center items-center py-20">
          <Loader className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : quizzes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz) => (
            <Card key={quiz.id} className="flex flex-col">
                <CardHeader>
                    <CardTitle className="font-headline text-lg">{quiz.title}</CardTitle>
                <CardDescription>For course: {quiz.courseName}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground h-10 overflow-hidden text-ellipsis">{quiz.questions.length} questions</p>
                </CardContent>
                <CardFooter>
                    <Link href={`/quizzes/${quiz.id}`} passHref className="w-full">
                        <Button className="w-full">
                        <span>Take Quiz</span>
                        <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </CardFooter>
            </Card>
            ))}
        </div>
      ) : (
         <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
            <ClipboardCheck className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold">No quizzes available yet</h3>
            <p className="text-muted-foreground mt-2">Check back later for new quizzes.</p>
        </Card>
      )}
    </div>
  );
}
