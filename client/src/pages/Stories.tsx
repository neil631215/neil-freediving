import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { updateSEO, generateStructuredData } from "@/lib/seo";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ResponsiveImage from "@/components/ResponsiveImage";

export default function Stories() {
  const { data: stories, isLoading } = trpc.stories.list.useQuery();

  // SEO optimization
  useEffect(() => {
    updateSEO({
      title: "學員心得與潛水故事分享 | Neil Freediving",
      description: "閱讀 Neil Freediving 學員的真實心得與潛水故事。從恐水到愛上海洋，從新手到進階潛水員，每一個故事都是獨特的潛水旅程。",
      keywords: "自由潛水心得, 學員故事, 潛水經驗分享, AIDA課程心得",
      type: "website",
    });

    if (stories && stories.length > 0) {
      const storiesSchema = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "學員故事",
        description: "Neil Freediving 學員心得與潛水故事分享",
      };
      generateStructuredData(storiesSchema);
    }
  }, [stories]);

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "學員故事" }]} />
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-secondary py-20 mt-4">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            學員故事
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            每一次潛水，都是一段獨特的旅程
          </p>
        </div>
      </section>

      {/* Stories Grid */}
      <section className="py-12">
        <div className="container">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : stories && stories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {stories.map((story) => (
                <Card key={story.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {story.photo && (
                    <div className="aspect-square w-full overflow-hidden">
                      <ResponsiveImage
                        src={story.photo}
                        alt={story.studentName}
                        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 400px"
                        aspectRatio="1/1"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="text-xl">{story.studentName}</CardTitle>
                    {story.title && (
                      <p className="text-sm text-muted-foreground">
                        {story.title}
                      </p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-4 whitespace-pre-wrap">
                      {story.content}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">目前沒有學員故事</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
