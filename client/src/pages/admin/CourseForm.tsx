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

export default function CourseForm() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    courseTypeId: 1,
    level: "",
    excerpt: "",
    description: "",
    prerequisites: "",
    includes: "",
    duration: "",
    price: 0,
    earlyBirdPrice: 0,
    earlyBirdDeadline: "",
    coverImage: "",
    featured: false,
  });

  const { data: course, isLoading } = trpc.courses.getById.useQuery(
    { id: parseInt(id || "0") },
    { enabled: isEdit }
  );

  const createMutation = trpc.admin.courses.create.useMutation({
    onSuccess: () => {
      toast.success("課程已建立");
      setLocation("~/admin/courses");
    },
    onError: (error) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.courses.update.useMutation({
    onSuccess: () => {
      toast.success("課程已更新");
      setLocation("~/admin/courses");
    },
    onError: (error) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title || "",
        slug: course.slug || "",
        courseTypeId: course.courseTypeId || 1,
        level: course.level || "",
        excerpt: course.excerpt || "",
        description: course.description || "",
        prerequisites: course.prerequisites || "",
        includes: course.includes || "",
        duration: course.duration || "",
        price: course.price || 0,
        earlyBirdPrice: course.earlyBirdPrice || 0,
        earlyBirdDeadline: course.earlyBirdDeadline ? new Date(course.earlyBirdDeadline).toISOString().slice(0, 16) : "",
        coverImage: course.coverImage || "",
        featured: course.featured || false,
      });
    }
  }, [course]);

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
        onClick={() => setLocation("~/admin/courses")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        返回課程列表
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "編輯課程" : "新增課程"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">課程名稱 *</Label>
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
                  placeholder="例如: aida2-freediving"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="courseTypeId">課程類型 *</Label>
                <Select
                  value={formData.courseTypeId.toString()}
                  onValueChange={(value) => handleChange("courseTypeId", parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">自由潛水</SelectItem>
                    <SelectItem value="2">水肺潛水</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="level">等級 *</Label>
                <Input
                  id="level"
                  value={formData.level}
                  onChange={(e) => handleChange("level", e.target.value)}
                  placeholder="例如: AIDA2"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">課程時長 *</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) => handleChange("duration", e.target.value)}
                  placeholder="例如: 3天2夜"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">價格 (NT$) *</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => handleChange("price", parseInt(e.target.value))}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="earlyBirdPrice">早鳥優惠價 (NT$)</Label>
                <Input
                  id="earlyBirdPrice"
                  type="number"
                  value={formData.earlyBirdPrice}
                  onChange={(e) => handleChange("earlyBirdPrice", parseInt(e.target.value) || 0)}
                  placeholder="留空表示無早鳥優惠"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="earlyBirdDeadline">早鳥優惠截止日期</Label>
                <Input
                  id="earlyBirdDeadline"
                  type="datetime-local"
                  value={formData.earlyBirdDeadline}
                  onChange={(e) => handleChange("earlyBirdDeadline", e.target.value)}
                  placeholder="選擇截止日期時間"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">課程摘要</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => handleChange("excerpt", e.target.value)}
                rows={2}
                placeholder="簡短的課程介紹，顯示在列表頁"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">課程描述</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                rows={4}
                placeholder="詳細的課程內容說明"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prerequisites">報名條件</Label>
              <Textarea
                id="prerequisites"
                value={formData.prerequisites}
                onChange={(e) => handleChange("prerequisites", e.target.value)}
                rows={3}
                placeholder="例如：需持有 AIDA1 證照或同等資格"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="includes">課程包含 (每行一項)</Label>
              <Textarea
                id="includes"
                value={formData.includes}
                onChange={(e) => handleChange("includes", e.target.value)}
                rows={3}
                placeholder="教材費用&#10;證照費用&#10;裝備租借"
              />
            </div>

            <ImagePicker
              label="封面圖片"
              description="選擇或上傳課程封面圖片"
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
                設為精選課程
              </Label>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("~/admin/courses")}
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
