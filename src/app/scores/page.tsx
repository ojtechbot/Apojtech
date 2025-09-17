
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Award, Loader } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import type { Assignment } from "@/lib/types";

export default function ScoresPage() {
  const { user, loading: authLoading } = useAuth();
  const [gradedAssignments, setGradedAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user?.email) {
      const q = query(
        collection(db, "assignments"),
        where("studentEmail", "==", user.email),
        where("status", "==", "Graded"),
        orderBy("createdAt", "desc")
      );
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const assignmentsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Assignment));
        setGradedAssignments(assignmentsData);
        setIsLoading(false);
      }, (error) => {
        console.error("Error fetching scores: ", error);
        setIsLoading(false);
      });
      return () => unsubscribe();
    } else if (!authLoading && !user) {
      setIsLoading(false);
    }
  }, [user, authLoading]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Scores
        </h1>
        <p className="text-muted-foreground">
          Track your performance and view your results.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Graded Assignments</CardTitle>
          <CardDescription>A summary of your scores from all completed assignments.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
                <Loader className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : gradedAssignments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assignment</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead className="text-right">Grade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gradedAssignments.map(assignment => (
                  <TableRow key={assignment.id}>
                    <TableCell className="font-medium">{assignment.title}</TableCell>
                    <TableCell className="text-muted-foreground">{assignment.courseName}</TableCell>
                    <TableCell className="text-right font-semibold text-primary">{assignment.grade}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center border-dashed rounded-md">
                <Award className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold">No scores yet</h3>
                <p className="text-muted-foreground mt-2">Your scores from quizzes and assignments will appear here once they are graded.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
