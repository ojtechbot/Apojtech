
"use client";

import { useState } from "react";
import type { Assignment } from "@/lib/data";
import { assignments } from "@/lib/data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader, Sparkles, Terminal, CheckCircle } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { gradeSubmission } from "./actions";
import type { GradeAssignmentOutput } from "@/ai/flows/grade-assignment-flow";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useNotifications } from "@/hooks/use-notifications";
import { useAuth } from "@/hooks/use-auth";

interface AssignmentClientPageProps {
  assignment: Assignment;
}

export function AssignmentClientPage({ assignment: initialAssignment }: AssignmentClientPageProps) {
  const [assignment, setAssignment] = useState<Assignment>(initialAssignment);
  const [submission, setSubmission] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gradingResult, setGradingResult] = useState<GradeAssignmentOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const { toast } = useToast();
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignment) return;

    if (!submission) {
      toast({
        variant: "destructive",
        title: "No Submission",
        description: "Please enter your submission content.",
      });
      return;
    }
    setIsSubmitting(true);
    setError(null);
    setGradingResult(null);

    const result = await gradeSubmission({
      assignmentTitle: assignment.title,
      assignmentDescription: assignment.description,
      studentSubmission: submission,
    });

    if (result.error) {
      setError(result.error);
    } else if (result.result) {
      // Find the assignment in the global array and update it
      // This is a workaround for not having a proper backend/database.
      const assignmentIndex = assignments.findIndex(a => a.id === assignment.id);
      if (assignmentIndex !== -1) {
          assignments[assignmentIndex] = {
              ...assignments[assignmentIndex],
              status: "Graded",
              grade: `${result.result.grade}/100`
          };
      }
      
      // Update local state to reflect the change immediately
      setAssignment(prev => ({
          ...prev!,
          status: "Graded",
          grade: `${result.result!.grade}/100`
      }));

      setGradingResult(result.result);
      toast({
        title: "Submission Graded!",
        description: "Your assignment has been graded by the AI assistant.",
      });
      
      addNotification({
        title: 'Assignment Graded!',
        description: `Your grade for "${assignment.title}" is ${result.result.grade}/100.`,
        path: `/assignments/${assignment.id}`,
        recipientEmail: user?.email,
      });
    }

    setIsSubmitting(false);
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link href="/assignments" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Assignments
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          {assignment.title}
        </h1>
        <p className="text-muted-foreground mt-2">
            Due: {assignment.dueDate}
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-8">
          <Card>
              <CardHeader>
                  <CardTitle>Assignment Details</CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="prose dark:prose-invert max-w-full">
                      <p>{assignment.description}</p>
                  </div>
              </CardContent>
          </Card>
          {gradingResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="text-primary" />
                  Grading Result
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <Label>Grade</Label>
                    <span className="font-bold text-lg text-primary">{gradingResult.grade}/100</span>
                  </div>
                  <Progress value={gradingResult.grade} className="h-3 [&>div]:bg-primary" />
                </div>
                <div>
                  <Label>Feedback</Label>
                  <Alert className="mt-2 bg-background/50">
                    <Sparkles className="h-4 w-4" />
                    <AlertDescription>
                        <div className="prose prose-sm dark:prose-invert max-w-full">
                         {gradingResult.feedback}
                        </div>
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          )}
           {error && (
            <Alert variant="destructive">
              <Terminal className="h-4 w-4" />
              <AlertTitle>Grading Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
        <Card className="self-start">
            <CardHeader>
                <CardTitle>Submit Your Work</CardTitle>
                <CardDescription>Paste your HTML, CSS, and JS code into the box below.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="submission">Your Submission</Label>
                        <Textarea 
                            id="submission" 
                            value={submission} 
                            onChange={(e) => setSubmission(e.target.value)} 
                            placeholder="/* Paste your HTML, CSS, and JS code here. For example: */

// FILE: index.html
// <h1>Hello</h1>

// FILE: style.css
// h1 { color: blue; }

// FILE: script.js
// console.log('Hello from script');"
                            className="min-h-[350px] font-code"
                        />
                     </div>
                     <Button type="submit" className="w-full" disabled={isSubmitting || !submission}>
                        {isSubmitting ? (
                            <>
                                <Loader className="mr-2 h-4 w-4 animate-spin"/>
                                Submitting & Grading...
                            </>
                        ) : (
                            <>
                                <Sparkles className="mr-2 h-4 w-4"/>
                                Submit & Grade with AI
                            </>
                        )}
                     </Button>
                </form>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
