
import Link from "next/link";
import { quizzes } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function QuizzesPage() {
  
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
    </div>
  );
}
