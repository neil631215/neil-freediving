import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import CourseCard from "@/components/CourseCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { updateSEO, generateStructuredData, getCourseSchema } from "@/lib/seo";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function Courses() {
  const [selectedType, setSelectedType] = useState<number | null>(null);
  
  const { data: courseTypes, isLoading: typesLoading } = trpc.courseTypes.list.useQuery();
  const { data: allCourses, isLoading: coursesLoading } = trpc.courses.list.useQuery();
  const { data: filteredCourses, isLoading: filteredLoading } = trpc.courses.byType.useQuery(
    { courseTypeId: selectedType! },
    { enabled: selectedType !== null }
  );

  const displayCourses = selectedType !== null ? filteredCourses : allCourses;
  const isLoading = coursesLoading || filteredLoading;

  // SEO optimization
  useEffect(() => {
    updateSEO({
      title: "自由潛水與水肺潛水課程 | AIDA & PADI 國際認證 - Neil Freediving",
      description: "提供 AIDA1 入門、AIDA2 進階、AIDA3 大師級自由潛水證照課程，以及 PADI Open Water 水肺潛水課程。小班制教學（每班 4-6 人），專業 AIDA/PADI 教練團隊，安全有保障。提供完整裝備租借、水下攝影服務。",
      keywords: "自由潛水課程, AIDA證照, 水肺潛水課程, PADI證照, 潛水教學, 潛水訓練",
      image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/freediver.webp",
      type: "website",
    });

    // Add course list structured data
    if (displayCourses && displayCourses.length > 0) {
      const courseSchemas = displayCourses.slice(0, 3).map((course) =>
        getCourseSchema({
          name: course.title,
          description: course.description || course.title,
          provider: "Neil Freediving",
          price: course.price,
          currency: "TWD",
        })
      );

      generateStructuredData({
        "@context": "https://schema.org",
        "@graph": courseSchemas,
      });
    }
  }, [displayCourses]);

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "課程總覽" }]} />
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-secondary py-20 mt-4">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            課程總覽
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            從入門到進階，我們提供完整的潛水課程體系
          </p>
        </div>
      </section>

      {/* Course Types Tabs */}
      <section className="py-12">
        <div className="container">
          {typesLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : courseTypes && courseTypes.length > 0 ? (
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-12">
                <TabsTrigger value="all" onClick={() => setSelectedType(null)}>
                  全部課程
                </TabsTrigger>
                {courseTypes.map((type) => (
                  <TabsTrigger
                    key={type.id}
                    value={type.slug}
                    onClick={() => setSelectedType(type.id)}
                  >
                    {type.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          ) : (
            <div className="text-center py-8">
              <button
                onClick={() => setSelectedType(null)}
                className="text-primary hover:underline"
              >
                查看全部課程
              </button>
            </div>
          )}

          {/* Courses Grid */}
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : displayCourses && displayCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">目前沒有課程</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
