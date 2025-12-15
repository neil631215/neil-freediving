import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Search, ChevronDown } from "lucide-react";
import { Loader2 } from "lucide-react";
import { updateSEO, generateStructuredData, getFAQPageSchema } from "@/lib/seo";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function FAQ() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  const { data: faqs, isLoading } = trpc.faqs.list.useQuery();

  // 取得所有分類
  const categories = faqs
    ? Array.from(new Set(faqs.map((faq) => faq.category).filter(Boolean)))
    : [];

  // 篩選 FAQ
  const filteredFaqs = faqs?.filter((faq) => {
    const matchesSearch =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory =
      !selectedCategory || faq.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // 依分類分組
  const faqsByCategory = filteredFaqs?.reduce((acc, faq) => {
    const category = faq.category || "其他";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(faq);
    return acc;
  }, {} as Record<string, typeof faqs>);

  // SEO optimization
  useEffect(() => {
    updateSEO({
      title: "常見問題 FAQ | 自由潛水課程、裝備、安全須知 - Neil Freediving",
      description: "解答自由潛水與水肺潛水的常見問題，包含課程報名流程、費用說明、裝備準備清單、安全須知、證照取得條件、退款政策等。提供完整的 FAQ 解答，讓您安心報名課程。",
      keywords: "自由潛水常見問題, 潛水FAQ, 潛水課程問題, 潛水裝備, 潛水安全",
      image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/freediver.webp",
      type: "website",
    });

    // Add FAQ structured data
    if (faqs && faqs.length > 0) {
      const faqSchema = getFAQPageSchema(
        faqs.map((faq) => ({
          question: faq.question,
          answer: faq.answer,
        }))
      );

      generateStructuredData(faqSchema);
    }
  }, [faqs]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "常見問題" }]} />
      </div>

      {/* Hero Section */}
      <section className="relative py-20 px-4 bg-gradient-to-r from-primary/10 via-primary/5 to-background mt-4">
        <div className="container max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            常見問題 FAQ
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            以下為本館自由潛水常見問題與官方解答。若未涵蓋您的提問，歡迎透過 LINE／IG 與我們聯繫。
          </p>

          {/* 搜尋框 */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="text"
              placeholder="搜尋問題或關鍵字..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-14 text-lg border-2 focus:border-primary"
            />
          </div>
        </div>
      </section>

      {/* 分類標籤 */}
      <section className="py-8 px-4 border-b">
        <div className="container max-w-4xl mx-auto">
          <div className="flex flex-wrap gap-2 justify-center">
            <Badge
              variant={selectedCategory === null ? "default" : "outline"}
              className="cursor-pointer px-4 py-2 text-sm"
              onClick={() => setSelectedCategory(null)}
            >
              全部
            </Badge>
            {categories.map((category) => (
              <Badge
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                className="cursor-pointer px-4 py-2 text-sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ 內容 */}
      <section className="py-12 px-4">
        <div className="container max-w-4xl mx-auto">
          {filteredFaqs && filteredFaqs.length > 0 ? (
            <div className="space-y-8">
              {Object.entries(faqsByCategory || {}).map(([category, categoryFaqs]) => (
                <Card key={category} className="border-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <span className="text-primary">📌</span>
                      {category}
                    </CardTitle>
                    <CardDescription>
                      {categoryFaqs?.length || 0} 個問題
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                      {categoryFaqs?.map((faq, index) => (
                        <AccordionItem key={faq.id} value={`item-${faq.id}`}>
                          <AccordionTrigger className="text-left hover:no-underline">
                            <div className="flex items-start gap-3 pr-4">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center mt-0.5">
                                {index + 1}
                              </span>
                              <span className="font-medium">{faq.question}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pl-9 pr-4">
                            <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                              {faq.answer}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-2 border-dashed">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground text-lg">
                  找不到符合條件的問題，請嘗試其他關鍵字或分類
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* 退款政策區塊 */}
      <section className="py-12 px-4 bg-muted/30">
        <div className="container max-w-4xl mx-auto">
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <span>📋</span>
                退款與改期政策
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="grid gap-3">
                <div className="flex items-start gap-3">
                  <span className="text-primary font-semibold">✓</span>
                  <p><strong>開課前 14天（含）以前：</strong>全額退費或免費改期一次</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary font-semibold">✓</span>
                  <p><strong>開課前 3–7 天：</strong>退費 50% 或免費改期一次</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary font-semibold">✓</span>
                  <p><strong>開課前 0–2 天／當日：</strong>恕不退費；可補差額轉讓名額</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="text-primary font-semibold">✓</span>
                  <p><strong>不可抗力（場館關閉／海況不佳）：</strong>優先改期；無法配合者可全額退費</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4 pt-4 border-t">
                * 最終解釋權及安全裁量權由本館與任課教練依當日情況行使。
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 text-center">
        <div className="container max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-4">還有其他問題？</h2>
          <p className="text-muted-foreground mb-6">
            歡迎透過 LINE 或 Instagram 與我們聯繫，我們會盡快為您解答
          </p>
          <div className="flex gap-4 justify-center">
            <a
              href="https://line.me/ti/p/YOUR_LINE_ID"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#00B900] text-white rounded-lg hover:bg-[#00A000] transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
              </svg>
              LINE 聯繫
            </a>
            <a
              href="https://instagram.com/YOUR_IG_ID"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
              Instagram 聯繫
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
