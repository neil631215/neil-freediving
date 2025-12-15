import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ImagePicker } from "@/components/ImagePicker";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function StoryForm() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    studentName: "",
    title: "",
    content: "",
    photo: "",
    relatedCourseId: 0,
    featured: false,
  });

  const { data: story, isLoading } = trpc.stories.getById.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isEdit }
  );

  const createMutation = trpc.admin.stories.create.useMutation({
    onSuccess: () => {
      toast.success("學員故事已建立");
      setLocation("~/admin/stories");
    },
    onError: (error) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.stories.update.useMutation({
    onSuccess: () => {
      toast.success("學員故事已更新");
      setLocation("~/admin/stories");
    },
    onError: (error) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  useEffect(() => {
    if (story) {
      setFormData({
        studentName: story.studentName,
        title: story.title,
        content: story.content ?? "",
        photo: story.photo ?? "",
        relatedCourseId: story.relatedCourseId ?? 0,
        featured: story.featured ?? false,
      });
    }
  }, [story]);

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
        onClick={() => setLocation("~/admin/stories")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        返回學員故事列表
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "編輯學員故事" : "新增學員故事"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="studentName">學員姓名 *</Label>
                <Input
                  id="studentName"
                  value={formData.studentName}
                  onChange={(e) => handleChange("studentName", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">故事標題 *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  placeholder="例如: 從恐水到愛上大海的旅程"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">故事內容 *</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => handleChange("content", e.target.value)}
                rows={10}
                placeholder="學員的學習歷程與心得分享..."
                required
              />
            </div>

            <ImagePicker
              label="學員照片"
              description="選擇或上傳學員故事封面照片"
              value={formData.photo}
              onChange={(url) => handleChange("photo", url)}
            />

            <div className="flex items-center space-x-2">
              <Checkbox
                id="featured"
                checked={formData.featured}
                onCheckedChange={(checked) => handleChange("featured", checked)}
              />
              <Label htmlFor="featured" className="cursor-pointer">
                設為精選故事
              </Label>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("~/admin/stories")}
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
                {isEdit ? "更新" : "建立"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
