
"use client";

import { useState } from "react";
import { getAssignmentById } from "@/lib/data";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, FileCheck, FileUp, Loader, Upload } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";

export default function AssignmentPage({ params }: { params: { id: string } }) {
  const assignment = getAssignmentById(params.id);
  const [file, setFile] = useState<File | null>(null);
  const [comments, setComments] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  if (!assignment) {
    notFound();
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== "application/zip") {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload a .zip file.",
        });
        setFile(null);
      } else {
        setFile(selectedFile);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({
        variant: "destructive",
        title: "No File Selected",
        description: "Please select a zip file to submit.",
      });
      return;
    }
    setIsSubmitting(true);
    // Placeholder for submission logic
    console.log("Submitting:", { file, comments });

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    toast({
      title: "Submission Successful!",
      description: "Your assignment has been submitted for grading.",
    });

    setIsSubmitting(false);
    // Here you would typically redirect or update the UI state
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
        <Card>
            <CardHeader>
                <CardTitle>Assignment Details</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="prose dark:prose-invert">
                    <p>{assignment.description}</p>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Submit Your Work</CardTitle>
                <CardDescription>Upload your assignment file (.zip) and add any comments.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="file-upload">Assignment File (.zip)</Label>
                        <div className="relative border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center text-center">
                           {file ? (
                                <>
                                    <FileCheck className="h-10 w-10 text-primary" />
                                    <p className="mt-2 font-semibold">{file.name}</p>
                                    <p className="text-xs text-muted-foreground">{Math.round(file.size / 1024)} KB</p>
                                    <Button variant="link" size="sm" onClick={() => setFile(null)} className="mt-2">Change file</Button>
                                </>
                           ) : (
                                <>
                                    <FileUp className="h-10 w-10 text-muted-foreground" />
                                    <p className="mt-2 text-sm text-muted-foreground">Drag & drop or click to upload</p>
                                    <Input id="file-upload" type="file" accept=".zip" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                </>
                           )}
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="comments">Comments (optional)</Label>
                        <Textarea id="comments" value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Add any notes for your instructor..."/>
                     </div>
                     <Button type="submit" className="w-full" disabled={isSubmitting || !file}>
                        {isSubmitting ? (
                            <>
                                <Loader className="mr-2 h-4 w-4 animate-spin"/>
                                Submitting...
                            </>
                        ) : (
                            <>
                                <Upload className="mr-2 h-4 w-4"/>
                                Submit Assignment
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
