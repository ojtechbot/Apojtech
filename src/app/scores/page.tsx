
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Award } from "lucide-react";

export default function ScoresPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Scores
        </h1>
        <p className="text-muted-foreground">
          Track your performance and view your results.
        </p>
      </div>
      <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
        <Award className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold">No scores yet</h3>
        <p className="text-muted-foreground mt-2">Your scores from quizzes and assignments will appear here once they are graded.</p>
      </Card>
    </div>
  );
}
