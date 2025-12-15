import { trpc } from "@/lib/trpc";
import PostCard from "@/components/PostCard";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { updateSEO, generateStructuredData } from "@/lib/seo";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function Blog() {
  const { data: posts, isLoading } = trpc.post.list.useQuery();

  // SEO optimization
  useEffect(() => {
    updateSEO({
      title: "自由潛水知識與技巧分享 | Neil Freediving 部落格",
      description: "分享自由潛水呼吸技巧、耳壓平衡方法、安全守則、裝備選購指南、台灣潛點介紹等實用知識。由專業 AIDA/PADI 教練編寫，幫助潛水員提升技能、避免危險，安全探索海洋世界。",
      keywords: "自由潛水技巧, 潛水知識, 耳壓平衡, 呼吸訓練, 潛水安全, 潛點介紹",
      image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/coral.webp",
      type: "website",
    });

    // Add blog structured data
    if (posts && posts.length > 0) {
      const blogSchema = {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "Neil Freediving 部落格",
        description: "自由潛水知識與技巧分享",
        publisher: {
          "@type": "Organization",
          name: "Neil Freediving",
        },
        blogPost: posts.slice(0, 5).map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          datePublished: post.createdAt.toISOString(),
        })),
      };

      generateStructuredData(blogSchema);
    }
  }, [posts]);

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "部落格" }]} />
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-secondary py-20 mt-4">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            部落格
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            潛水知識、技巧分享、潛點介紹與海洋保育
          </p>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="py-12">
        <div className="container">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : posts && posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">目前沒有文章</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
