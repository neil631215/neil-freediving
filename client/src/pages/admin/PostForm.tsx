import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ImagePicker } from "@/components/ImagePicker";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function PostForm() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    categoryId: 1,
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    tags: "",
    coverImage: "",
    featured: false,
  });

  const { data: post, isLoading } = trpc.post.getById.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isEdit && !!id }
  );

  const createMutation = trpc.admin.posts.create.useMutation({
    onSuccess: () => {
      toast.success("文章已建立");
      setLocation("~/admin/posts");
    },
    onError: (error) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.posts.update.useMutation({
    onSuccess: () => {
      toast.success("文章已更新");
      setLocation("~/admin/posts");
    },
    onError: (error) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  useEffect(() => {
    if (post) {
      setFormData({
        categoryId: post.categoryId ?? 1,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt ?? "",
        content: post.content ?? "",
        tags: post.tags ?? "",
        coverImage: post.coverImage ?? "",
        featured: post.featured ?? false,
      });
    }
  }, [post]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isEdit) {
      updateMutation.mutate({
        id: parseInt(id!),
        ...formData,
      });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (isLoading && isEdit) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-4xl">
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => setLocation("~/admin/posts")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        返回文章列表
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "編輯文章" : "新增文章"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">文章標題 *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">網址代碼 *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => handleChange("slug", e.target.value)}
                  placeholder="例如: freediving-breathing-tips"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryId">文章分類 *</Label>
              <Select
                value={formData.categoryId.toString()}
                onValueChange={(value) => handleChange("categoryId", parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">自由潛水技巧</SelectItem>
                  <SelectItem value="2">水肺潛水技巧</SelectItem>
                  <SelectItem value="3">潛水安全</SelectItem>
                  <SelectItem value="4">潛點介紹</SelectItem>
                  <SelectItem value="5">裝備指南</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">文章摘要 *</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => handleChange("excerpt", e.target.value)}
                rows={2}
                placeholder="簡短的文章摘要，顯示在列表頁"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">文章內容 *</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => handleChange("content", e.target.value)}
                rows={12}
                placeholder="完整的文章內容（支援 Markdown 格式）"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">標籤 (逗號分隔)</Label>
              <Input
                id="tags"
                value={formData.tags}
                onChange={(e) => handleChange("tags", e.target.value)}
                placeholder="例如: 呼吸技巧, 放鬆訓練, 初學者"
              />
            </div>

            <ImagePicker
              label="封面圖片"
              description="選擇或上傳文章封面圖片"
              value={formData.coverImage}
              onChange={(url) => handleChange("coverImage", url)}
            />

            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                checked={formData.featured}
                onCheckedChange={(checked) => handleChange("featured", checked)}
              />
              <Label htmlFor="featured" className="cursor-pointer">
                設為精選文章
              </Label>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("~/admin/posts")}
              >
                取消
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {isEdit ? "更新" : "發布"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
