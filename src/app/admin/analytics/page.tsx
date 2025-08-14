

"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const courseEnrollmentData: any[] = [];

const studentProgressData: any[] = [];

const COLORS = ['#FFBB28', '#00C49F', '#0088FE'];

export default function AnalyticsPage() {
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
            <CardTitle>Course Enrollment</CardTitle>
            <CardDescription>Number of students enrolled in each course.</CardDescription>
          </CardHeader>
          <CardContent>
            {courseEnrollmentData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                <BarChart data={courseEnrollmentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="students" fill="hsl(var(--primary))" />
                </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="text-center text-muted-foreground py-20">
                   No enrollment data available.
                </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Student Progress</CardTitle>
            <CardDescription>Overall student progress across all courses.</CardDescription>
          </CardHeader>
          <CardContent>
            {studentProgressData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                    <Pie
                    data={studentProgressData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                    {studentProgressData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
                </ResponsiveContainer>
            ) : (
                <div className="text-center text-muted-foreground py-20">
                   No student progress data available.
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
