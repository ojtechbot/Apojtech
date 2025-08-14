"use client";

import { useState } from "react";
import { summarizeSyllabus } from "./actions";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader, Sparkles, Terminal } from "lucide-react";

export function SyllabusSummarizer({ content }: { content: string }) {
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSummarize = async () => {
    setIsLoading(true);
    setError(null);
    setSummary(null);

    const result = await summarizeSyllabus(content);
    if (result.error) {
      setError(result.error);
    } else {
      setSummary(result.summary);
    }
    setIsLoading(false);
  };

  return (
    <div className="my-6 p-4 rounded-lg border border-dashed border-primary/50 bg-primary/5">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
            <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                AI-Powered Summary
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
                Get the key points of the syllabus in seconds.
            </p>
        </div>
        <Button onClick={handleSummarize} disabled={isLoading}>
        {isLoading ? (
            <>
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            Generating...
            </>
        ) : (
            "Summarize with AI"
        )}
        </Button>
      </div>

      {summary && (
        <Alert className="mt-4 bg-background">
          <Sparkles className="h-4 w-4" />
          <AlertTitle>Summary</AlertTitle>
          <AlertDescription>
            <div className="prose prose-sm dark:prose-invert">
                {summary}
            </div>
          </AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive" className="mt-4">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
