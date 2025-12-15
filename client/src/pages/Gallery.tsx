import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import ResponsiveImage from "@/components/ResponsiveImage";
import { StaggerContainer, StaggerItem, FadeInUp } from "@/components/ScrollAnimation";

export default function Gallery() {
  const { data: mediaItems, isLoading } = trpc.media.list.useQuery({});
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const categories = ["all", "課程活動", "學員成果", "海洋美景"];

  const filteredItems =
    filter === "all"
      ? mediaItems
      : mediaItems?.filter((item) => item.category === filter);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "精彩花絮" }]} />
      </div>

      {/* Header */}
      <FadeInUp>
        <section className="bg-gradient-to-br from-primary/10 via-accent/5 to-background py-16 mt-4">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold">精彩花絮</h1>
              <p className="text-lg text-muted-foreground">
                記錄每一次探索海洋的美好時刻,分享學員們的成長與喜悅。
              </p>
            </div>
          </div>
        </section>
      </FadeInUp>

      {/* Filter Buttons */}
      <section className="py-8 border-b border-border">
        <div className="container">
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <Button
                key={category}
                variant={filter === category ? "default" : "outline"}
                onClick={() => setFilter(category)}
              >
                {category === "all" ? "全部" : category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-16">
        <div className="container">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredItems && filteredItems.length > 0 ? (
            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredItems.map((item) => (
                <StaggerItem key={item.id}>
                  <div
                    className="group relative aspect-square overflow-hidden rounded-lg cursor-pointer hover:shadow-xl transition-all"
                    onClick={() => setSelectedImage(item.url)}
                  >
                    <ResponsiveImage
                      src={item.url}
                      alt={item.altText || item.fileName}
                      aspectRatio="1/1"
                      className="object-cover group-hover:scale-110 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                        <h3 className="font-semibold mb-1">{item.fileName}</h3>
                        {item.altText && (
                          <p className="text-sm text-white/90 line-clamp-2">
                            {item.altText}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground">目前沒有圖片</p>
            </div>
          )}
        </div>
      </section>

      {/* Image Modal */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-4xl p-0">
          <DialogTitle className="sr-only">圖片預覽</DialogTitle>
          {selectedImage && (
            <img
              src={selectedImage}
              alt="Gallery"
              className="w-full h-auto rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
