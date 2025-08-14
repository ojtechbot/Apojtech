import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, CheckCircle, Award, Star } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { courses, achievements } from "@/lib/data";

export default function Dashboard() {
  const firstCourse = courses[0];
  const totalPoints = achievements.reduce((sum, ach) => sum + ach.points, 0);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back! Here's a summary of your learning journey.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Enrolled Courses
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              out of {courses.length} available
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Completed Courses
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">
              Great progress!
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Points Earned
            </CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPoints}</div>
            <p className="text-xs text-muted-foreground">
              Keep it up!
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Badges Unlocked</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{achievements.length}</div>
            <p className="text-xs text-muted-foreground">
              View your collection
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Continue Learning</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-6 items-center">
                 <Image
                    src="https://placehold.co/800x450.png"
                    data-ai-hint="technology learning"
                    alt={firstCourse.title}
                    width={250}
                    height={140}
                    className="rounded-lg object-cover"
                  />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground">{firstCourse.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{firstCourse.description}</p>
                   <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{firstCourse.duration}</span>
                    <span>•</span>
                    <span>{firstCourse.category}</span>
                  </div>
                  <Link href={`/courses/${firstCourse.id}`} passHref>
                    <Button className="mt-4">Go to Course</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Recent Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {achievements.slice(0,3).map((achievement) => (
                    <li key={achievement.id} className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-full">
                            <Award className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <p className="font-semibold text-foreground">{achievement.title}</p>
                            <p className="text-sm text-muted-foreground">{achievement.description}</p>
                        </div>
                    </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
