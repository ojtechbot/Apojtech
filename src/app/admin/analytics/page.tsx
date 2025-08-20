
"use client"

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { courses, assignments } from "@/lib/data";
import { Loader } from 'lucide-react';

export default function AnalyticsPage() {
  const [lessonsPerCourseData, setLessonsPerCourseData] = useState<any[]>([]);
  const [assignmentStatusData, setAssignmentStatusData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Calculate data on the client-side to prevent hydration mismatch
    const lessonsData = courses.map(course => ({
      name: course.title,
      lessons: course.lessons.length,
    }));
    setLessonsPerCourseData(lessonsData);

    const assignmentData = [
      { name: 'Graded', value: assignments.filter(a => a.status === 'Graded').length, fill: 'hsl(var(--primary))' },
      { name: 'Submitted', value: assignments.filter(a => a.status === 'Submitted').length, fill: 'hsl(var(--secondary))' },
      { name: 'Not Submitted', value: assignments.filter(a => a.status === 'Not Submitted').length, fill: 'hsl(var(--muted))' },
    ].filter(item => item.value > 0);
    setAssignmentStatusData(assignmentData);
    setIsLoading(false);

  }, []);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Analytics
        </h1>
        <p className="text-muted-foreground">
          Visualizing the platform's data and student engagement.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Lessons Per Course</CardTitle>
            <CardDescription>Number of lessons in each course.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="flex justify-center items-center h-[300px]">
                    <Loader className="h-8 w-8 animate-spin text-primary"/>
                </div>
            ) : lessonsPerCourseData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                <BarChart data={lessonsPerCourseData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-15} textAnchor="end" height={50} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="lessons" fill="hsl(var(--primary))" />
                </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="text-center text-muted-foreground py-20">
                   No course data available.
                </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Assignment Status</CardTitle>
            <CardDescription>Overall status of student assignments.</CardDescription>
          </CardHeader>
          <CardContent>
             {isLoading ? (
                <div className="flex justify-center items-center h-[300px]">
                    <Loader className="h-8 w-8 animate-spin text-primary"/>
                </div>
            ) : assignmentStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie
                    data={assignmentStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                    {assignmentStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
                </ResponsiveContainer>
            ) : (
                <div className="text-center text-muted-foreground py-20">
                   No assignment data available.
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
