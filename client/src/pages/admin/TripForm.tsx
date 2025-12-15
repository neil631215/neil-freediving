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

export default function TripForm() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    destination: "",
    description: "",
    duration: "",
    itinerary: "",
    price: 0,
    startDate: "",
    endDate: "",
    maxParticipants: 10,
    coverImage: "",
    accommodation: "",
    transportation: "",
    featured: false,
  });

  const { data: trip, isLoading } = trpc.trips.getBySlug.useQuery(
    { slug: id || "" },
    { enabled: false }
  );

  const createMutation = trpc.admin.trips.create.useMutation({
    onSuccess: () => {
      toast.success("潛旅已建立");
      setLocation("~/admin/trips");
    },
    onError: (error) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.trips.update.useMutation({
    onSuccess: () => {
      toast.success("潛旅已更新");
      setLocation("~/admin/trips");
    },
    onError: (error) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  useEffect(() => {
    if (trip) {
      setFormData({
        title: trip.title,
        slug: trip.slug,
        destination: trip.destination,
        description: "",
        duration: "",
        itinerary: trip.itinerary ?? "",
        price: trip.price,
        startDate: new Date(trip.startDate).toISOString().split("T")[0],
        endDate: new Date(trip.endDate).toISOString().split("T")[0],
        maxParticipants: 10,
        coverImage: trip.coverImage ?? "",
        accommodation: trip.accommodation ?? "",
        transportation: trip.transportation ?? "",
        featured: trip.featured ?? false,
      });
    }
  }, [trip]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const submitData = {
      ...formData,
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
    };

    if (isEdit) {
      updateMutation.mutate({
        id: parseInt(id!),
        ...submitData,
      });
    } else {
      createMutation.mutate(submitData);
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
        onClick={() => setLocation("~/admin/trips")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        返回潛旅列表
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "編輯潛旅" : "新增潛旅"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">潛旅名稱 *</Label>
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
                  placeholder="例如: green-island-2024"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="destination">目的地 *</Label>
                <Input
                  id="destination"
                  value={formData.destination}
                  onChange={(e) => handleChange("destination", e.target.value)}
                  placeholder="例如: 綠島"
                  required
                />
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">出發日期 *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => handleChange("startDate", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">結束日期 *</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => handleChange("endDate", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="itinerary">行程內容</Label>
              <Textarea
                id="itinerary"
                value={formData.itinerary}
                onChange={(e) => handleChange("itinerary", e.target.value)}
                rows={6}
                placeholder="詳細的行程說明..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">簡短描述 *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                rows={2}
                placeholder="簡短的潛旅介紹"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">行程天數 *</Label>
              <Input
                id="duration"
                value={formData.duration}
                onChange={(e) => handleChange("duration", e.target.value)}
                placeholder="例如: 3天2夜"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxParticipants">最大人數 *</Label>
              <Input
                id="maxParticipants"
                type="number"
                value={formData.maxParticipants}
                onChange={(e) => handleChange("maxParticipants", parseInt(e.target.value))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accommodation">住宿資訊</Label>
              <Textarea
                id="accommodation"
                value={formData.accommodation}
                onChange={(e) => handleChange("accommodation", e.target.value)}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="transportation">交通資訊</Label>
              <Textarea
                id="transportation"
                value={formData.transportation}
                onChange={(e) => handleChange("transportation", e.target.value)}
                rows={2}
              />
            </div>

            <ImagePicker
              label="封面圖片"
              description="選擇或上傳潛旅封面圖片"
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
                設為精選潛旅
              </Label>
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("~/admin/trips")}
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
