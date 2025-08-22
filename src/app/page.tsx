
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Award, BookOpen, PieChart as PieChartIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { courses, achievements as allAchievements, assignments } from "@/lib/data";
import { WelcomeBanner } from "./welcome-banner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect } from "react";
import type { Course } from "@/lib/data";
import { Skeleton } from "@/components/ui/skeleton";


function MyCourses() {
    const [studentCourses, setStudentCourses] = useState<Course[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        // In a real app, this would come from a database based on the logged-in user.
        // For this demo, we'll show the first course if it exists.
        setStudentCourses(courses.length > 0 ? [courses[0]] : []);
        setIsLoading(false);
    }, []);

    const LoadingSkeleton = () => (
         <div className="col-span-1 lg:col-span-2">
             <h2 className="text-2xl font-bold font-headline mb-4 flex items-center gap-2">
                <BookOpen />
                My Courses
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <Skeleton className="h-32 w-full" />
                    <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
                    <CardFooter><Skeleton className="h-10 w-full" /></CardFooter>
                </Card>
                <Card className="h-full flex flex-col items-center justify-center border-dashed p-6">
                    <Skeleton className="h-10 w-10 rounded-full mb-2"/>
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2 mt-1" />
                </Card>
            </div>
        </div>
    );

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    return (
        <div className="col-span-1 lg:col-span-2">
            <h2 className="text-2xl font-bold font-headline mb-4 flex items-center gap-2">
                <BookOpen />
                My Courses
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {studentCourses.length > 0 ? studentCourses.map((course) => (
                    <Card key={course.id} className="flex flex-col overflow-hidden group">
                        <div className="relative">
                            <Image
                                src={course.image}
                                alt={course.title}
                                width={400}
                                height={225}
                                className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-105"
                                data-ai-hint="online learning"
                            />
                        </div>
                        <CardHeader>
                            <CardTitle className="font-headline text-lg h-14">{course.title}</CardTitle>
                        </CardHeader>
                        <CardFooter>
                            <Link href={`/courses/${course.id}`} passHref className="w-full">
                                <Button className="w-full" variant="secondary">
                                    <span>Continue Learning</span>
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </Link>
                        </CardFooter>
                    </Card>
                )) : (
                     <Card className="h-full flex flex-col items-center justify-center border-dashed">
                        <CardContent className="text-center p-6">
                            <p className="text-muted-foreground">You are not enrolled in any courses yet.</p>
                        </CardContent>
                    </Card>
                )}
                 <Link href="/courses" passHref>
                    <Card className="h-full flex flex-col items-center justify-center border-dashed hover:border-primary hover:bg-muted transition-colors">
                        <CardContent className="text-center p-6">
                            <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-2"/>
                            <p className="font-semibold text-foreground">Browse All Courses</p>
                            <p className="text-sm text-muted-foreground">Find your next challenge.</p>
                        </CardContent>
                    </Card>
                </Link>
            </div>
        </div>
    )
}

function StudentAnalytics() {
    const [assignmentProgressData, setAssignmentProgressData] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        // Calculate data on the client to avoid hydration mismatch
        const data = [
            { name: 'Graded', value: assignments.filter(a => a.status === 'Graded').length, fill: 'hsl(var(--primary))' },
            { name: 'Submitted', value: assignments.filter(a => a.status === 'Submitted').length, fill: 'hsl(var(--secondary))' },
            { name: 'Not Started', value: assignments.filter(a => a.status === 'Not Submitted').length, fill: 'hsl(var(--muted))' },
        ];
        setAssignmentProgressData(data);
        setIsLoading(false);
    }, []);

    const LoadingSkeleton = () => (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
                <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                <CardContent className="h-[200px] flex items-center justify-center"><Skeleton className="h-32 w-32 rounded-full"/></CardContent>
            </Card>
            <Card>
                <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                <CardContent className="h-[200px] flex items-center justify-center"><Skeleton className="h-32 w-full"/></CardContent>
            </Card>
        </div>
    );

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-headline">
                       <PieChartIcon />
                        Assignment Status
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {assignments.length > 0 ? (
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie
                                data={assignmentProgressData.filter(d => d.value > 0)}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                {assignmentProgressData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                         <div className="flex items-center justify-center h-[200px] text-muted-foreground">
                            No assignment data yet.
                        </div>
                    )}
                </CardContent>
            </Card>
            <Card>
                 <CardHeader>
                    <CardTitle className="font-headline">Recent Quiz Scores</CardTitle>
                </CardHeader>
                 <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={[]} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="score" fill="hsl(var(--primary))" />
                        </BarChart>
                    </ResponsiveContainer>
                     <div className="flex items-center justify-center text-muted-foreground text-sm">
                        Quiz score tracking is not yet implemented.
                     </div>
                </CardContent>
            </Card>
        </div>
    )
}

function Achievements() {
    return (
        <div className="col-span-1">
             <h2 className="text-2xl font-bold font-headline mb-4 flex items-center gap-2">
                <Award />
                Achievements
            </h2>
            <Card>
                <CardContent className="p-6 space-y-4">
                     {allAchievements.length > 0 ? allAchievements.map((achievement) => (
                        <div key={achievement.id} className="flex items-center gap-4">
                            <div className="p-2 bg-secondary/20 rounded-md">
                                <Award className="h-6 w-6 text-secondary" />
                            </div>
                            <div>
                                <p className="font-semibold">{achievement.title}</p>
                                <p className="text-sm text-muted-foreground">{achievement.description}</p>
                            </div>
                            <div className="ml-auto font-bold text-primary">+{achievement.points} pts</div>
                        </div>
                     )) : (
                         <div className="flex items-center justify-center h-24 text-muted-foreground">
                            No achievements yet.
                        </div>
                     )}
                </CardContent>
            </Card>
        </div>
    )
}


export default function Dashboard() {
  const { user, loading } = useAuth();
  
  if (loading) {
      return (
          <div className="flex flex-col gap-12">
              <WelcomeBanner />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                      <MyCourses />
                      <StudentAnalytics />
                  </div>
                  <div className="lg:col-span-1">
                      <Achievements />
                  </div>
              </div>
          </div>
      )
  }
  
  if (!user) {
      return (
           <div className="flex flex-col gap-12">
             <WelcomeBanner />
            <p>Please <Link href="/auth" className="underline text-primary">sign in</Link> to see your dashboard.</p>
           </div>
      )
  }

  return (
    <div className="flex flex-col gap-12">
      <WelcomeBanner />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <MyCourses />
            <StudentAnalytics />
        </div>
        <div className="lg:col-span-1">
            <Achievements />
        </div>
      </div>
    </div>
  );
}
