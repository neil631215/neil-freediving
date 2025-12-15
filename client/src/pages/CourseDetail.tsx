import { useRoute, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, Clock, Users, CheckCircle, ArrowLeft, UserPlus, AlertCircle } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { updateSEO, generateStructuredData, getCourseSchema } from "@/lib/seo";
import { Breadcrumb } from "@/components/Breadcrumb";
import ResponsiveImage from "@/components/ResponsiveImage";
import { FadeInUp, StaggerContainer, StaggerItem } from "@/components/ScrollAnimation";
import CountdownTimer from "@/components/CountdownTimer";

export default function CourseDetail() {
  const [, params] = useRoute("/courses/:slug");
  const slug = params?.slug || "";

  const { data: course, isLoading } = trpc.courses.getBySlug.useQuery({ slug });
  const { data: schedules, isLoading: schedulesLoading } = trpc.schedules.byCourse.useQuery(
    { courseId: course?.id! },
    { enabled: !!course?.id }
  );

  // SEO optimization - MUST be before any early returns
  useEffect(() => {
    if (course) {
      updateSEO({
        title: `${course.title} | 課程詳情 - Neil Freediving`,
        description: course.description || `${course.title}。包含理論課程、平壓技巧、呼吸訓練、海洋實習。小班制教學，專業教練指導。`,
        keywords: `${course.title}, 自由潛水訓練, 潛水證照, 潛水課程`,
        image: course.coverImage || "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/freediver.webp",
        type: "website",
      });

      // Add course structured data
      const courseSchema = getCourseSchema({
        name: course.title,
        description: course.description || course.title,
        provider: "Neil Freediving",
        price: course.price,
        currency: "TWD",
      });

      generateStructuredData(courseSchema);
    }
  }, [course]);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not found state
  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">課程不存在</h1>
        <Link href="/courses">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回課程列表
          </Button>
        </Link>
      </div>
    );
  }

  const includes = course.includes ? JSON.parse(course.includes) : [];
  const gallery = course.gallery ? JSON.parse(course.gallery) : [];

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[
          { label: "課程總覽", href: "/courses" },
          { label: course.title }
        ]} />
      </div>

      {/* Hero */}
      <section className="relative h-[400px] bg-muted mt-4">
        {course.coverImage && (
          <ResponsiveImage
            src={course.coverImage}
            alt={course.title}
            className="object-cover"
            containerClassName="absolute inset-0"
            sizes="100vw"
            fadeIn={true}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="container">
            <Link href="/courses">
              <Button variant="ghost" size="sm" className="mb-4 text-white hover:bg-white/20">
                <ArrowLeft className="mr-2 h-4 w-4" />
                返回課程列表
              </Button>
            </Link>
            <div className="flex items-center space-x-2 mb-2">
              {course.level && <Badge variant="secondary">{course.level}</Badge>}
              {course.duration && (
                <Badge variant="outline" className="bg-white/10 text-white border-white">
                  <Clock className="mr-1 h-3 w-3" />
                  {course.duration}
                </Badge>
              )}
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">{course.title}</h1>
            <p className="text-xl text-white/90">{course.excerpt}</p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>課程介紹</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap">{course.description}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Prerequisites */}
              {course.prerequisites && (
                <Card>
                  <CardHeader>
                    <CardTitle>參加條件</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap">{course.prerequisites}</p>
                  </CardContent>
                </Card>
              )}

              {/* Includes */}
              {includes.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>課程包含</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {includes.map((item: string, index: number) => (
                        <li key={index} className="flex items-start space-x-2">
                          <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Gallery */}
              {gallery.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>課程照片</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {gallery.map((image: string, index: number) => (
                        <StaggerItem key={index}>
                          <ResponsiveImage
                            src={image}
                            alt={`課程照片 ${index + 1}`}
                            aspectRatio="1/1"
                            className="object-cover hover:scale-105 transition-transform duration-300"
                            containerClassName="rounded-lg overflow-hidden"
                            sizes="(max-width: 640px) 50vw, 33vw"
                          />
                        </StaggerItem>
                      ))}
                    </StaggerContainer>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Early Bird Countdown */}
              {course.earlyBirdPrice && course.earlyBirdDeadline && new Date(course.earlyBirdDeadline) > new Date() && (
                <CountdownTimer
                  deadline={new Date(course.earlyBirdDeadline)}
                  earlyBirdPrice={course.earlyBirdPrice}
                  regularPrice={course.price}
                />
              )}

              {/* Price & CTA */}
              <Card>
                <CardHeader>
                  <CardTitle>課程費用</CardTitle>
                </CardHeader>
                <CardContent>
                  {course.earlyBirdPrice && course.earlyBirdDeadline && new Date(course.earlyBirdDeadline) > new Date() ? (
                    <div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <div className="text-3xl font-bold text-primary">
                          NT$ {course.earlyBirdPrice.toLocaleString()}
                        </div>
                        <Badge variant="secondary">早鳥優惠</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground line-through mb-4">
                        原價 NT$ {course.price.toLocaleString()}
                      </div>
                    </div>
                  ) : (
                    <div className="text-3xl font-bold text-primary mb-4">
                      NT$ {course.price.toLocaleString()}
                    </div>
                  )}
                  <Link href={`/contact?course=${course.slug}`}>
                    <Button className="w-full" size="lg">
                      立即報名
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Schedules */}
              <Card>
                <CardHeader>
                  <CardTitle>近期梯次</CardTitle>
                </CardHeader>
                <CardContent>
                  {schedulesLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : schedules && schedules.length > 0 ? (
                    <div className="space-y-4">
                      {schedules.slice(0, 5).map((schedule) => {
                        const capacityRate = (schedule.currentStudents / schedule.maxStudents) * 100;
                        const isLimited = capacityRate >= 80;
                        
                        return (
                        <div key={schedule.id} className={`border rounded-lg p-4 hover:bg-muted/50 transition-colors ${isLimited ? 'border-orange-300 bg-orange-50/50 dark:bg-orange-950/20' : ''}`}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDate(schedule.startDate)}</span>
                              </div>
                              <div className="flex items-center space-x-2 text-sm">
                                <Users className="h-4 w-4 text-muted-foreground" />
                                <span>
                                  {schedule.currentStudents}/{schedule.maxStudents} 人
                                </span>
                                {isLimited && schedule.status === "available" && (
                                  <Badge variant="destructive" className="ml-2 text-xs flex items-center gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    名額有限
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Badge
                              variant={
                                schedule.status === "available"
                                  ? "default"
                                  : schedule.status === "waitlist"
                                  ? "secondary"
                                  : "outline"
                              }
                            >
                              {schedule.status === "available"
                                ? "可報名"
                                : schedule.status === "waitlist"
                                ? "候補中"
                                : "已額滿"}
                            </Badge>
                          </div>
                          <Link href={`/register?type=course&courseId=${course.slug}&scheduleId=${schedule.id}`}>
                            <Button 
                              size="sm" 
                              className="w-full"
                              disabled={schedule.status === "full"}
                            >
                              <UserPlus className="h-4 w-4 mr-2" />
                              {schedule.status === "available" ? "立即報名" : schedule.status === "waitlist" ? "加入候補" : "已額滿"}
                            </Button>
                          </Link>
                        </div>
                      );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">目前沒有開放梯次</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
