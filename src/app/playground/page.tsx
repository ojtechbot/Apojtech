
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CodeEditor } from "./code-editor";
import { useAuth } from "@/hooks/use-auth";
import { Loader, Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PlaygroundPage() {
  const { user, loading } = useAuth();

  if (loading) {
      return (
          <div className="flex flex-col gap-8">
              <Card>
                  <CardHeader><CardTitle><Loader className="animate-spin" /></CardTitle></CardHeader>
                  <CardContent><p>Loading...</p></CardContent>
              </Card>
          </div>
      )
  }

  if (!user) {
      return (
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
              <Lock className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold">Access Denied</h3>
              <p className="text-muted-foreground mt-2">You must be signed in to use the playground.</p>
              <Button asChild className="mt-4">
                  <Link href="/auth">Sign In</Link>
              </Button>
          </Card>
      )
  }


  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Code Playground
        </h1>
        <p className="text-muted-foreground">
          Practice your coding skills in this interactive, project-based environment.
        </p>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Project Editor</CardTitle>
            <CardDescription>Create projects, add files, and run your code. Your work can be saved to the cloud.</CardDescription>
        </CardHeader>
        <CardContent>
            <CodeEditor />
        </CardContent>
      </Card>
    </div>
  );
}
