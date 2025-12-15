import { useRoute, useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { ImagePicker } from "@/components/ImagePicker";
import { HeroSlidePreview } from "@/components/HeroSlidePreview";

export default function HeroSlideForm() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const id = params.id === "new" ? null : Number(params.id);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [image, setImage] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonLink, setButtonLink] = useState("");
  const [order, setOrder] = useState(0);
  const [active, setActive] = useState(true);

  const { data: slide, isLoading } = trpc.admin.heroSlides.getById.useQuery(
    { id: id! },
    { enabled: !!id }
  );

  useEffect(() => {
    if (slide) {
      setTitle(slide.title);
      setSubtitle(slide.subtitle || "");
      setImage(slide.image || "");
      setButtonText(slide.buttonText || "");
      setButtonLink(slide.buttonLink || "");
      setOrder(slide.order);
      setActive(slide.active);
    }
  }, [slide]);

  const createMutation = trpc.admin.heroSlides.create.useMutation({
    onSuccess: () => {
      toast.success("輪播項目已建立");
      setLocation("~/admin/hero-slides");
    },
    onError: (error: any) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.heroSlides.update.useMutation({
    onSuccess: () => {
      toast.success("輪播項目已更新");
      setLocation("~/admin/hero-slides");
    },
    onError: (error: any) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      title,
      subtitle: subtitle || null,
      image: image || null,
      buttonText: buttonText || null,
      buttonLink: buttonLink || null,
      order,
      active,
    };

    if (id) {
      updateMutation.mutate({ id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 即時預覽 */}
      <HeroSlidePreview
        title={title}
        subtitle={subtitle}
        image={image}
        buttonText={buttonText}
        buttonLink={buttonLink}
      />

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => setLocation("~/admin/hero-slides")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{id ? "編輯輪播" : "新增輪播"}</h1>
          <p className="text-muted-foreground mt-1">設定首頁輪播的內容和樣式</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>輪播內容</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">主標題 *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：探索海洋的兩種方式"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subtitle">副標題</Label>
              <Textarea
                id="subtitle"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="例如：自由潛水與水肺潛水的專業教學，小班制、安全優先..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>背景圖片</Label>
              <ImagePicker value={image} onChange={setImage} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="buttonText">按鈕文字</Label>
                <Input
                  id="buttonText"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="例如：探索課程"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="buttonLink">按鈕連結</Label>
                <Input
                  id="buttonLink"
                  value={buttonLink}
                  onChange={(e) => setButtonLink(e.target.value)}
                  placeholder="例如：/courses"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="order">排序順序</Label>
                <Input
                  id="order"
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  min={0}
                />
                <p className="text-sm text-muted-foreground">數字越小越前面</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="active">狀態</Label>
                <div className="flex items-center space-x-2 pt-2">
                  <Switch id="active" checked={active} onCheckedChange={setActive} />
                  <Label htmlFor="active" className="cursor-pointer">
                    {active ? "啟用" : "停用"}
                  </Label>
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    儲存中...
                  </>
                ) : (
                  "儲存"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("~/admin/hero-slides")}
              >
                取消
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
