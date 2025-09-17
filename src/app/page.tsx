
"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, ShieldCheck, Users, Zap, Star, Quote } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { courses } from "@/lib/data";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import banners from "@/app/lib/placeholder-images.json";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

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

const testimonials = [
  {
    name: "Alex Johnson",
    role: "Frontend Developer",
    avatar: "https://i.pravatar.cc/150?u=alex-johnson",
    text: "The React course was a game-changer for me. The hands-on projects in the playground made all the difference. I landed my dream job just a month after completing it!",
    stars: 5,
  },
  {
    name: "Samantha Lee",
    role: "UX/UI Designer",
    avatar: "https://i.pravatar.cc/150?u=samantha-lee",
    text: "As a designer, understanding HTML and CSS deeply was crucial. The instructors are fantastic and the community is so supportive. Highly recommended!",
    stars: 5,
  },
  {
    name: "Mike Chen",
    role: "Aspiring Coder",
    avatar: "https://i.pravatar.cc/150?u=mike-chen",
    text: "I started with zero coding knowledge. The 'HTML for Absolute Beginners' course was perfectly paced and easy to follow. I'm now confidently building my own web pages.",
    stars: 4,
  }
];

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-16 md:gap-24">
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
                  <div className="p-6 sm:p-8 md:p-12 space-y-4">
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
                  <div className="hidden md:block h-[350px]">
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
        <h2 className="text-2xl sm:text-3xl font-bold text-center font-headline mb-2">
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
              <div className="relative overflow-hidden">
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
                <p className="text-sm text-muted-foreground flex-grow line-clamp-3">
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
        <h2 className="text-2xl sm:text-3xl font-bold text-center font-headline mb-2">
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

       <section>
        <h2 className="text-2xl sm:text-3xl font-bold text-center font-headline mb-2">
          What Our Students Say
        </h2>
        <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
          Thousands of learners have found success with our courses. Here's what they have to say.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="flex flex-col p-6">
              <CardContent className="p-0 flex-grow">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-5 w-5",
                        i < testimonial.stars ? "text-amber-400 fill-amber-400" : "text-muted-foreground"
                      )}
                    />
                  ))}
                </div>
                <Quote className="h-6 w-6 text-primary/30 mb-2" />
                <p className="text-muted-foreground italic mb-4">"{testimonial.text}"</p>
              </CardContent>
              <div className="flex items-center gap-4 mt-auto">
                <Avatar>
                  <AvatarImage src={testimonial.avatar} />
                  <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <Card className="bg-gradient-to-br from-primary/80 to-primary text-primary-foreground overflow-hidden">
            <div className="p-8 md:p-12 grid md:grid-cols-2 items-center gap-8">
                <div className="space-y-4">
                    <h2 className="text-2xl sm:text-3xl font-bold font-headline">Ready to Start Learning?</h2>
                    <p className="text-primary-foreground/80">
                        Create an account today and join thousands of students who are building their future with APOJ LMS.
                    </p>
                </div>
                <div className="flex justify-start md:justify-end">
                     <Button asChild size="lg" variant="secondary" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                      <Link href="/auth">
                        Sign Up for Free <ArrowRight className="ml-2 h-5 w-5" />
                      </Link>
                    </Button>
                </div>
            </div>
        </Card>
      </section>
    </div>
  );
}
