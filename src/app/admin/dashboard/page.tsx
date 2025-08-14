

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, CheckCircle, BarChart3, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link";
import { courses, assignments } from "@/lib/data";

export default function AdminDashboard() {

  const recentUsers: any[] = [];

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
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              No students have signed up yet.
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
            <div className="text-2xl font-bold">{courses.length}</div>
             <p className="text-xs text-muted-foreground">
              {courses.length > 0 ? `${courses.length} course(s) available.` : 'No courses available.'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Submissions</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignments.length}</div>
             <p className="text-xs text-muted-foreground">
              {assignments.length > 0 ? `Total of ${assignments.length} submission(s).` : 'No submissions yet.'}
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

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Students</CardTitle>
            <CardDescription>An overview of the most recent student sign-ups.</CardDescription>
          </CardHeader>
          <CardContent>
             {recentUsers.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sign-up Date</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {recentUsers.map((user) => (
                    <TableRow key={user.email}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                        <Badge variant={user.status === 'Active' ? 'default' : 'secondary'} className={user.status === 'Active' ? 'bg-green-500/20 text-green-700' : ''}>
                            {user.status}
                        </Badge>
                        </TableCell>
                        <TableCell>{user.date}</TableCell>
                        <TableCell>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem>View details</DropdownMenuItem>
                                <DropdownMenuItem>Assign course</DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
             ) : (
                <div className="text-center text-muted-foreground py-12">
                    No students have signed up yet.
                </div>
             )}
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Recent Assignments</CardTitle>
                <CardDescription>Assignments that have been recently submitted.</CardDescription>
            </CardHeader>
            <CardContent>
                {assignments.length > 0 ? (
                <ul className="space-y-4">
                    {assignments.slice(0, 4).map(assignment => (
                        <li key={assignment.id} className="flex items-center justify-between">
                            <div>
                                <Link href="#" className="font-medium hover:underline">{assignment.title}</Link>
                                <p className="text-sm text-muted-foreground">{assignment.courseName}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm">{assignment.status}</p>
                                {assignment.grade && <p className="text-xs text-muted-foreground">{assignment.grade}</p>}
                            </div>
                        </li>
                    ))}
                </ul>
                ) : (
                    <div className="text-center text-muted-foreground py-10">
                        No assignments submitted yet.
                    </div>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
