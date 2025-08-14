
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
          Practice your coding skills in this interactive environment.
        </p>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>JavaScript Editor</CardTitle>
            <CardDescription>Write and run your JavaScript code below. The output will appear in the console.</CardDescription>
        </CardHeader>
        <CardContent>
            <CodeEditor />
        </CardContent>
      </Card>
    </div>
  );
}
