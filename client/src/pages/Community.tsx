import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import ResponsiveImage from "@/components/ResponsiveImage";
import { StaggerContainer, StaggerItem, FadeInUp } from "@/components/ScrollAnimation";

export default function Community() {
  const { data: stories, isLoading: storiesLoading } = trpc.stories.list.useQuery();
  const { data: faqs, isLoading: faqsLoading } = trpc.faqs.list.useQuery();

  // Group FAQs by category
  const faqsByCategory = faqs?.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, typeof faqs>);

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "學員與社群" }]} />
      </div>

      {/* Hero */}
      <FadeInUp>
        <section className="bg-gradient-to-br from-primary to-secondary py-20 mt-4">
          <div className="container text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              學員與社群
            </h1>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              聽聽學員的真實分享，找到你想知道的答案
            </p>
          </div>
        </section>
      </FadeInUp>

      {/* Content */}
      <section className="py-12">
        <div className="container">
          <Tabs defaultValue="stories" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-12">
              <TabsTrigger value="stories">學員故事</TabsTrigger>
              <TabsTrigger value="faq">常見問題</TabsTrigger>
            </TabsList>

            {/* Student Stories */}
            <TabsContent value="stories">
              {storiesLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : stories && stories.length > 0 ? (
                <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {stories.map((story) => (
                    <StaggerItem key={story.id}>
                      <Card className="h-full">
                        {story.photo && (
                          <ResponsiveImage
                            src={story.photo}
                            alt={story.studentName}
                            aspectRatio="1/1"
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                          />
                        )}
                        <CardHeader>
                          <CardTitle className="line-clamp-2">{story.title}</CardTitle>
                          <CardDescription>{story.studentName}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-4">
                            {story.content}
                          </p>
                        </CardContent>
                      </Card>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">目前沒有學員故事</p>
                </div>
              )}
            </TabsContent>

            {/* FAQ */}
            <TabsContent value="faq">
              {faqsLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : faqsByCategory && Object.keys(faqsByCategory).length > 0 ? (
                <div className="max-w-4xl mx-auto space-y-8">
                  {Object.entries(faqsByCategory).map(([category, categoryFaqs]) => (
                    <FadeInUp key={category}>
                      <h2 className="text-2xl font-bold mb-4">{category}</h2>
                      <Accordion type="single" collapsible className="w-full">
                        {categoryFaqs.map((faq) => (
                          <AccordionItem key={faq.id} value={`item-${faq.id}`}>
                            <AccordionTrigger className="text-left">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="prose prose-sm max-w-none">
                                <p className="whitespace-pre-wrap">{faq.answer}</p>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </FadeInUp>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">目前沒有常見問題</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
}
