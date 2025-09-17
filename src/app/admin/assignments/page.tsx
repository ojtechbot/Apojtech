
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoreVertical, PlusCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from "@/components/ui/textarea";
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useNotifications } from "@/hooks/use-notifications";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import type { Assignment, Course } from "@/lib/types";

export default function AdminAssignmentsPage() {
  const [localAssignments, setLocalAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newAssignmentData, setNewAssignmentData] = useState({
      title: "",
      description: "",
      courseName: "",
      studentEmail: ""
  });
  const { toast } = useToast();
  const { addNotification } = useNotifications();
  
  useEffect(() => {
    const assignmentsQuery = query(collection(db, "assignments"), orderBy("createdAt", "desc"));
    const unsubscribeAssignments = onSnapshot(assignmentsQuery, (snapshot) => {
      const assignmentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Assignment);
      setLocalAssignments(assignmentsData);
      setIsLoading(false);
    });

    const coursesQuery = query(collection(db, "courses"), orderBy("title", "asc"));
    const unsubscribeCourses = onSnapshot(coursesQuery, (snapshot) => {
        const coursesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Course);
        setCourses(coursesData);
    });

    return () => {
      unsubscribeAssignments();
      unsubscribeCourses();
    };
  }, []);

  const handleCreateAssignment = async () => {
    if(!newAssignmentData.title || !newAssignmentData.courseName || !newAssignmentData.studentEmail) {
        toast({variant: "destructive", title: "Missing fields", description: "Please fill out all required fields."});
        return;
    }

    const newAssignment: Omit<Assignment, 'id'> = {
        ...newAssignmentData,
        dueDate: "Not Set",
        status: "Not Submitted",
        createdAt: serverTimestamp(),
    };

    const newDoc = await addDoc(collection(db, "assignments"), newAssignment);
    
    toast({title: "Assignment Created", description: `Assigned "${newAssignment.title}" to ${newAssignment.studentEmail}.`});
    
    addNotification({
        title: 'New Assignment!',
        description: `You have been assigned: "${newAssignment.title}"`,
        path: `/assignments/${newDoc.id}`,
        recipientEmail: newAssignmentData.studentEmail,
    });

    setIsCreateModalOpen(false);
    setNewAssignmentData({ title: "", description: "", courseName: "", studentEmail: "" });
  };
  
  return (
    <>
    <div className="flex flex-col gap-8">
       <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            Assignments
            </h1>
            <p className="text-muted-foreground">
            Create and manage student assignments.
            </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Assignment
        </Button>
      </div>

      <Card>
          <CardHeader>
            <CardTitle>All Assignments</CardTitle>
            <CardDescription>A list of all assignments in the system.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            ) : localAssignments.length > 0 ? (
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                        <span className="sr-only">Actions</span>
                    </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {localAssignments.map((assignment) => (
                    <TableRow key={assignment.id}>
                        <TableCell className="font-medium">{assignment.title}</TableCell>
                        <TableCell>{assignment.courseName}</TableCell>
                        <TableCell className="text-muted-foreground">{assignment.studentEmail}</TableCell>
                        <TableCell>{assignment.status}</TableCell>
                        <TableCell>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
             ) : (
                <div className="text-center text-muted-foreground py-12">
                    No assignments have been created yet.
                </div>
             )}
          </CardContent>
        </Card>
    </div>

    {/* Create Assignment Dialog */}
    <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Create New Assignment</DialogTitle>
                <DialogDescription>
                    Fill in the details below to create and assign a new assignment.
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" value={newAssignmentData.title} onChange={e => setNewAssignmentData({...newAssignmentData, title: e.target.value})} placeholder="e.g., Build a Portfolio Website" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="courseName">Course</Label>
                    <Select onValueChange={value => setNewAssignmentData({...newAssignmentData, courseName: value})}>
                         <SelectTrigger>
                            <SelectValue placeholder="Select a course" />
                        </SelectTrigger>
                        <SelectContent>
                            {courses.map(course => (
                                <SelectItem key={course.id} value={course.title}>{course.title}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" value={newAssignmentData.description} onChange={e => setNewAssignmentData({...newAssignmentData, description: e.target.value})} placeholder="Provide a detailed description of the assignment..." />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="studentEmail">Assign to Student (Email)</Label>
                    <Input id="studentEmail" type="email" value={newAssignmentData.studentEmail} onChange={e => setNewAssignmentData({...newAssignmentData, studentEmail: e.target.value})} placeholder="student@example.com" />
                </div>
            </div>
            <DialogFooter>
                <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateAssignment}>Create</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}

    