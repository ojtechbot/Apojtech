
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Star, ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { courses, testimonials } from "@/lib/data";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { WelcomeBanner } from "./welcome-banner";


function LatestCourses() {
    const latestCourses = courses.slice(0, 3);
    return (
        <div>
            <h2 className="text-2xl font-bold font-headline mb-6">Latest Courses</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestCourses.map((course) => (
                <Card key={course.id} className="flex flex-col overflow-hidden group">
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
                    <CardHeader>
                    <CardTitle className="font-headline text-lg h-14">{course.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                    <div className="text-sm text-muted-foreground flex items-center justify-between">
                        <span>{course.category}</span>
                        <span>{course.duration}</span>
                    </div>
                    </CardContent>
                    <CardFooter>
                    <Link href={`/courses/${course.id}`} passHref className="w-full">
                        <Button className="w-full">
                        <span>View Course</span>
                        <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                    </CardFooter>
                </Card>
                ))}
            </div>
        </div>
    )
}

function StudentTestimonials() {
    return (
        <div className="py-12">
            <h2 className="text-2xl font-bold font-headline text-center mb-8">What Students Are Saying</h2>
            <Carousel
                opts={{
                align: "start",
                loop: true,
                }}
                className="w-full max-w-xs sm:max-w-xl md:max-w-2xl lg:max-w-4xl xl:max-w-6xl mx-auto"
            >
                <CarouselContent>
                {testimonials.map((testimonial) => (
                    <CarouselItem key={testimonial.id} className="md:basis-1/2 lg:basis-1/3">
                    <div className="p-1 h-full">
                        <Card className="h-full flex flex-col">
                            <CardHeader className="flex-row items-center gap-4">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={testimonial.avatar} />
                                    <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-base font-semibold">{testimonial.name}</CardTitle>
                                    <CardDescription>on {testimonial.course}</CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-muted-foreground italic">"{testimonial.content}"</p>
                            </CardContent>
                            <CardFooter>
                                <div className="flex text-yellow-400">
                                    <Star className="h-5 w-5 fill-current" />
                                    <Star className="h-5 w-5 fill-current" />
                                    <Star className="h-5 w-5 fill-current" />
                                    <Star className="h-5 w-5 fill-current" />
                                    <Star className="h-5 w-5 fill-current" />
                                </div>
                            </CardFooter>
                        </Card>
                    </div>
                    </CarouselItem>
                ))}
                </CarouselContent>
                <CarouselPrevious className="ml-12" />
                <CarouselNext className="mr-12" />
            </Carousel>
        </div>
    );
}

export default function Dashboard() {

  return (
    <div className="flex flex-col gap-12">
      <WelcomeBanner />
      <LatestCourses />
      <StudentTestimonials />
    </div>
  );
}
