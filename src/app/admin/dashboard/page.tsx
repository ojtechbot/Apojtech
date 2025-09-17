
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, CheckCircle, BarChart3 } from "lucide-react";
import Link from "next/link";
import { Skeleton } from '@/components/ui/skeleton';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import type { Assignment } from '@/lib/types';

export default function AdminDashboard() {
  const [courseCount, setCourseCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [assignmentCount, setAssignmentCount] = useState(0);
  const [recentAssignments, setRecentAssignments] = useState<Assignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const coursesQuery = query(collection(db, 'courses'));
    const usersQuery = query(collection(db, 'users'));
    const assignmentsQuery = query(collection(db, 'assignments'), orderBy('createdAt', 'desc'), limit(5));

    const unsubCourses = onSnapshot(coursesQuery, (snapshot) => {
      setCourseCount(snapshot.size);
    });

    const unsubUsers = onSnapshot(usersQuery, (snapshot) => {
      setUserCount(snapshot.size);
    });

    const unsubAssignments = onSnapshot(assignmentsQuery, (snapshot) => {
        const assignmentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Assignment);
        setRecentAssignments(assignmentsData);
        // Also update total assignment count from a separate listener if needed,
        // but for now, we'll listen to all assignments for the count.
        setIsLoading(false);
    }, () => {
        setIsLoading(false);
    });
    
    const allAssignmentsQuery = query(collection(db, 'assignments'));
    const unsubAllAssignments = onSnapshot(allAssignmentsQuery, (snapshot) => {
        setAssignmentCount(snapshot.size);
    });

    return () => {
      unsubCourses();
      unsubUsers();
      unsubAssignments();
      unsubAllAssignments();
    };
  }, []);

  if (isLoading) {
    return (
        <div className="flex flex-col gap-8">
            <div>
                <Skeleton className="h-9 w-1/3" />
                <Skeleton className="h-5 w-1/2 mt-2" />
            </div>
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card><CardHeader><Skeleton className="h-5 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/4" /></CardContent></Card>
                <Card><CardHeader><Skeleton className="h-5 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/4" /></CardContent></Card>
                <Card><CardHeader><Skeleton className="h-5 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/4" /></CardContent></Card>
                <Card><CardHeader><Skeleton className="h-5 w-2/3" /></CardHeader><CardContent><Skeleton className="h-8 w-1/4" /></CardContent></Card>
             </div>
             <div className="grid gap-8">
                <Card>
                    <CardHeader>
                        <Skeleton className="h-6 w-1/4" />
                        <Skeleton className="h-5 w-1/3 mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Overview of the Learning Management System.
        </p>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Students
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userCount}</div>
            <p className="text-xs text-muted-foreground">
              {userCount} student(s) registered.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Courses
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courseCount}</div>
             <p className="text-xs text-muted-foreground">
              {courseCount > 0 ? `${courseCount} course(s) available.` : 'No courses available.'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Submissions</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignmentCount}</div>
             <p className="text-xs text-muted-foreground">
              {assignmentCount > 0 ? `Total of ${assignmentCount} submission(s).` : 'No submissions yet.'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Now</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
             Real-time analytics not enabled.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8">
        <Card>
            <CardHeader>
                <CardTitle>Recent Assignments</CardTitle>
                <CardDescription>Assignments that have been recently created or submitted.</CardDescription>
            </CardHeader>
            <CardContent>
                {recentAssignments.length > 0 ? (
                <ul className="space-y-4">
                    {recentAssignments.map(assignment => (
                        <li key={assignment.id} className="flex items-center justify-between">
                            <div>
                                <Link href="#" className="font-medium hover:underline">{assignment.title}</Link>
                                <p className="text-sm text-muted-foreground">{assignment.courseName} - <span className="font-medium text-foreground">{assignment.studentEmail}</span></p>
                            </div>
                            <div className="text-right">
                                <Badge variant={assignment.status === 'Graded' ? 'default' : 'secondary'}>{assignment.status}</Badge>
                                {assignment.grade && <p className="text-xs text-muted-foreground">Grade: {assignment.grade}</p>}
                            </div>
                        </li>
                    ))}
                </ul>
                ) : (
                    <div className="text-center text-muted-foreground py-10">
                        No assignments created yet.
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
