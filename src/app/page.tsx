
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, ShieldCheck, Users, Zap } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { courses } from "@/lib/data";
import { WelcomeBanner } from "./welcome-banner";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import banners from "@/lib/placeholder-images.json";

const features = [
  {
    icon: <BookOpen className="h-8 w-8 text-primary" />,
    title: "Expert-Led Courses",
    description: "Learn from industry professionals with our comprehensive course catalog.",
  },
  {
    icon: <Zap className="h-8 w-8 text-primary" />,
    title: "Interactive Playground",
    description: "Practice your skills in a real-time coding environment with our code playground.",
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-primary" />,
    title: "AI-Powered Grading",
    description: "Get instant, constructive feedback on your assignments with our AI assistant.",
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: "Community Support",
    description: "Connect with peers and instructors on our active discussion boards.",
  },
];

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-12">
      <Carousel
        opts={{
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: 5000,
          }),
        ]}
        className="w-full"
      >
        <CarouselContent>
          {banners.homepage.map((banner) => (
            <CarouselItem key={banner.seed}>
              <Card className="overflow-hidden">
                <div className="grid md:grid-cols-2 items-center">
                  <div className="p-8 md:p-12 space-y-4">
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground font-headline">
                      {banner.title}
                    </h1>
                    <p className="text-base sm:text-lg text-muted-foreground">
                      {banner.description}
                    </p>
                    <Button asChild size="lg">
                      <Link href="/courses">
                        Explore Courses <ArrowRight className="ml-2 h-5 w-5" />
                      </Link>
                    </Button>
                  </div>
                  <div className="hidden md:block h-full">
                    <Image
                      src={`https://picsum.photos/seed/${banner.seed}/${banner.width}/${banner.height}`}
                      alt={banner.title}
                      width={banner.width}
                      height={banner.height}
                      className="w-full h-full object-cover"
                      data-ai-hint={banner.hint}
                      priority={banner.seed === "1"}
                    />
                  </div>
                </div>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden lg:flex" />
        <CarouselNext className="hidden lg:flex" />
      </Carousel>

      <section>
        <h2 className="text-3xl font-bold text-center font-headline mb-2">
          Featured Courses
        </h2>
        <p className="text-muted-foreground text-center mb-8">
          Start your learning journey with our most popular courses.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0, 3).map((course) => (
            <Card
              key={course.id}
              className="flex flex-col overflow-hidden group"
            >
              <div className="relative">
                <Image
                  src={course.image}
                  alt={course.title}
                  width={400}
                  height={225}
                  className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                  data-ai-hint="online learning"
                />
              </div>
              <CardContent className="p-6 flex-grow flex flex-col">
                <h3 className="font-headline text-lg h-14 mb-2">
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground flex-grow">
                  {course.description}
                </p>
                <Button asChild className="mt-4 w-full">
                  <Link href={`/courses/${course.id}`}>
                    Start Learning <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-bold text-center font-headline mb-2">
          Why Choose APOJ LMS?
        </h2>
        <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
          We provide a comprehensive learning platform with modern tools to help
          you succeed.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => (
            <Card key={feature.title} className="text-center p-6">
              <div className="flex justify-center mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
