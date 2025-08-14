
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CodeEditor } from "./code-editor";

export default function PlaygroundPage() {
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
