import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import ResponsiveImage from "./ResponsiveImage";
import type { Course } from "../../../drizzle/schema";
import { trpc } from "@/lib/trpc";
import { AlertCircle } from "lucide-react";

interface CourseCardProps {
  course: Course;
}

function calculateCapacityStatus(schedules: any[]) {
  if (!schedules || schedules.length === 0) return null;
  
  // 找出最近的可報名梯次
  const upcomingSchedules = schedules.filter(
    (s) => s.status === "available" && new Date(s.startDate) > new Date()
  );
  
  if (upcomingSchedules.length === 0) return null;
  
  // 計算最高的報名率
  const maxCapacityRate = Math.max(
    ...upcomingSchedules.map((s) => (s.currentStudents / s.maxStudents) * 100)
  );
  
  if (maxCapacityRate >= 80) {
    return {
      isLimited: true,
      rate: Math.round(maxCapacityRate),
    };
  }
  
  return null;
}

export default function CourseCard({ course }: CourseCardProps) {
  const { data: schedules } = trpc.schedules.byCourse.useQuery(
    { courseId: course.id },
    { enabled: !!course.id }
  );
  
  const capacityStatus = calculateCapacityStatus(schedules || []);
  
  return (
    <Link href={`/courses/${course.slug}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
        {course.coverImage && (
          <div className="aspect-video w-full overflow-hidden">
            <ResponsiveImage
              src={course.coverImage}
              alt={course.title}
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 400px"
              aspectRatio="16/9"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {course.level && (
                <Badge variant="secondary">{course.level}</Badge>
              )}
              {capacityStatus?.isLimited && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  名額有限
                </Badge>
              )}
            </div>
            {course.duration && (
              <span className="text-sm text-muted-foreground">{course.duration}</span>
            )}
          </div>
          <CardTitle>{course.title}</CardTitle>
          <CardDescription>{course.excerpt}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">
            NT$ {course.price.toLocaleString()}
          </div>
        </CardContent>
        <CardFooter>
          <div className="w-full text-center py-2 px-4 bg-primary text-primary-foreground rounded-md font-medium">
            查看詳情
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
