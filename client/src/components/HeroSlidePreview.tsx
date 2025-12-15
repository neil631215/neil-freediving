import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface HeroSlidePreviewProps {
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
  buttonLink: string;
}

export function HeroSlidePreview({
  title,
  subtitle,
  image,
  buttonText,
  buttonLink,
}: HeroSlidePreviewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>即時預覽</CardTitle>
        <p className="text-sm text-muted-foreground">
          這是輪播在前台的實際呈現效果
        </p>
      </CardHeader>
      <CardContent>
        <div className="relative w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden rounded-lg">
          {/* 背景圖片 */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: image
                ? `url(${image})`
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            }}
          >
            {/* 深色遮罩 */}
            <div className="absolute inset-0 bg-black/40" />
          </div>

          {/* 內容區 */}
          <div className="relative h-full flex items-center">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl">
                {/* 標籤 */}
                <div className="inline-block px-4 py-1 bg-primary/20 backdrop-blur-sm rounded-full mb-4">
                  <span className="text-sm font-medium text-white">
                    專業潛水教學品牌
                  </span>
                </div>

                {/* 主標題 */}
                <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
                  {title || "請輸入主標題"}
                </h1>

                {/* 副標題 */}
                <p className="text-base md:text-lg lg:text-xl text-white/90 mb-8 leading-relaxed max-w-2xl">
                  {subtitle || "請輸入副標題"}
                </p>

                {/* 按鈕組 */}
                <div className="flex flex-wrap gap-4">
                  {buttonText && (
                    <Button size="lg" className="bg-primary hover:bg-primary/90">
                      {buttonText}
                      <svg
                        className="ml-2 h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </Button>
                  )}
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
                  >
                    預約諮詢
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* 輪播指示器 */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            <div className="w-2 h-2 rounded-full bg-white" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
            <div className="w-2 h-2 rounded-full bg-white/40" />
          </div>
        </div>

        {!image && (
          <p className="text-sm text-muted-foreground mt-4 text-center">
            尚未選擇背景圖片，預覽顯示預設漸層背景
          </p>
        )}
      </CardContent>
    </Card>
  );
}
