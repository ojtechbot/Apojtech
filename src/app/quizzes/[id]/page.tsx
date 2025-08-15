
"use client";

import { useState } from "react";
import { getQuizById, quizzes } from "@/lib/data";
import { notFound, useParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, X, RefreshCw } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export async function generateStaticParams() {
  return quizzes.map((quiz) => ({
    id: quiz.id,
  }));
}

export default function QuizPage() {
  const params = useParams();
  const id = params.id as string;
  const quiz = getQuizById(id);
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  if (!quiz) {
    notFound();
  }

  const handleAnswer = (answerIndex: number) => {
    if(selectedAnswer !== null) return;

    setSelectedAnswer(answerIndex);
    const isAnswerCorrect = quiz.questions[activeQuestion].correctAnswer === answerIndex;
    setIsCorrect(isAnswerCorrect);
    if (isAnswerCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (activeQuestion < quiz.questions.length - 1) {
      setActiveQuestion((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsCorrect(null);
    } else {
      setShowResult(true);
    }
  };

  const handleRestart = () => {
    setActiveQuestion(0);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowResult(false);
    setScore(0);
  }

  const progress = ((activeQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="flex flex-col gap-8 items-center">
      <div className="w-full max-w-2xl">
        <Link href="/quizzes" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Quizzes
        </Link>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">{quiz.title}</CardTitle>
                <CardDescription>Question {activeQuestion + 1} of {quiz.questions.length}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                   <Progress value={progress} className="h-2"/>
                </div>
                <h2 className="text-lg font-semibold text-foreground">{quiz.questions[activeQuestion].text}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {quiz.questions[activeQuestion].answers.map((answer, index) => {
                        const isSelected = selectedAnswer === index;
                        const isAnswerCorrect = isCorrect !== null && quiz.questions[activeQuestion].correctAnswer === index;
                        
                        return (
                            <Button
                                key={index}
                                variant={selectedAnswer === null || !isSelected ? 'outline' : isCorrect ? 'default' : 'destructive'}
                                className={cn(
                                    "h-auto justify-start p-4 text-left whitespace-normal",
                                    isSelected && isCorrect && "bg-green-500/10 border-green-500 text-green-700 hover:bg-green-500/20",
                                    isSelected && !isCorrect && "bg-red-500/10 border-red-500 text-red-700 hover:bg-red-500/20",
                                    isAnswerCorrect && "bg-green-500/10 border-green-500 text-green-700"
                                )}
                                onClick={() => handleAnswer(index)}
                                disabled={selectedAnswer !== null}
                            >
                                <span className="mr-4 font-bold">{String.fromCharCode(65 + index)}</span>
                                <span className="flex-1">{answer}</span>
                                {isSelected && isCorrect && <Check className="h-5 w-5 ml-4" />}
                                {isSelected && !isCorrect && <X className="h-5 w-5 ml-4" />}
                                {isAnswerCorrect && <Check className="h-5 w-5 ml-4"/>}
                            </Button>
                        )
                    })}
                </div>
                
                {selectedAnswer !== null && (
                    <div className="flex justify-end">
                         <Button onClick={handleNextQuestion} className="w-full sm:w-auto">
                            {activeQuestion < quiz.questions.length - 1 ? 'Next Question' : 'Show Results'}
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
      </div>

       <AlertDialog open={showResult} onOpenChange={setShowResult}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center text-2xl font-headline">Quiz Completed!</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-lg">
              Your Score: <span className="font-bold text-primary">{score}</span> / {quiz.questions.length}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <Link href="/quizzes" passHref>
                <Button variant="outline">Back to Quizzes</Button>
            </Link>
            <Button onClick={handleRestart}>
                <RefreshCw className="mr-2 h-4 w-4"/>
                Retake Quiz
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
