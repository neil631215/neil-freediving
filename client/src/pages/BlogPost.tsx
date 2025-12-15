import { useRoute, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Calendar, ArrowLeft, Loader2 } from "lucide-react";
import { useEffect } from "react";
import { updateSEO, generateStructuredData, getArticleSchema } from "@/lib/seo";
import { Breadcrumb } from "@/components/Breadcrumb";
import ResponsiveImage from "@/components/ResponsiveImage";

export default function BlogPost() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug || "";

  const { data: post, isLoading } = trpc.post.getBySlug.useQuery({ slug });

  // SEO optimization - MUST be called before any conditional returns
  useEffect(() => {
    if (post) {
      const excerpt = post.excerpt || post.content?.substring(0, 150) || "";
      
      updateSEO({
        title: `${post.title} | Neil Freediving 部落格`,
        description: excerpt,
        keywords: `${post.title}, 自由潛水, 潛水知識, 潛水技巧`,
        image: post.coverImage || "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/coral.webp",
        type: "article",
        author: "Neil Freediving",
        publishedTime: post.createdAt.toISOString(),
        modifiedTime: post.updatedAt.toISOString(),
      });

      // Add article structured data
      const articleSchema = getArticleSchema({
        title: post.title,
        description: excerpt,
        image: post.coverImage || "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/coral.webp",
        author: "Neil Freediving",
        publishedTime: post.createdAt.toISOString(),
        modifiedTime: post.updatedAt.toISOString(),
      });

      generateStructuredData(articleSchema);
    }
  }, [post]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">文章不存在</h1>
        <Link href="/blog">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回部落格
          </Button>
        </Link>
      </div>
    );
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[
          { label: "部落格", href: "/blog" },
          { label: post.title }
        ]} />
      </div>

      {/* Hero */}
      <section className="relative h-[400px] bg-muted mt-4">
        {post.coverImage && (
          <ResponsiveImage
            src={post.coverImage}
            alt={post.title}
            className="object-cover"
            containerClassName="absolute inset-0"
            sizes="100vw"
            fadeIn={true}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="container max-w-4xl">
            <Link href="/blog">
              <Button variant="ghost" size="sm" className="mb-4 text-white hover:bg-white/20">
                <ArrowLeft className="mr-2 h-4 w-4" />
                返回部落格
              </Button>
            </Link>
            <h1 className="text-4xl font-bold text-white mb-4">{post.title}</h1>
            <div className="flex items-center space-x-2 text-white/90">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(post.createdAt)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container max-w-4xl">
          <article className="prose prose-lg max-w-none">
            <p className="lead">{post.excerpt}</p>
            <div className="whitespace-pre-wrap">{post.content}</div>
          </article>
        </div>
      </section>
    </div>
  );
}
