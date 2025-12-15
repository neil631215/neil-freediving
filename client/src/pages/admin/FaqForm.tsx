import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function FaqForm() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    category: "課程相關",
    question: "",
    answer: "",
    order: 0,
  });

  const { data: faqs } = trpc.faqs.list.useQuery();
  const faq = faqs?.find(f => f.id === parseInt(id || "0"));
  const isLoading = false;

  const createMutation = trpc.admin.faqs.create.useMutation({
    onSuccess: () => {
      toast.success("FAQ 已建立");
      setLocation("~/admin/faqs");
    },
    onError: (error) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.faqs.update.useMutation({
    onSuccess: () => {
      toast.success("FAQ 已更新");
      setLocation("~/admin/faqs");
    },
    onError: (error) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  useEffect(() => {
    if (faq) {
      setFormData({
        category: faq.category,
        question: faq.question,
        answer: faq.answer,
        order: faq.order ?? 0,
      });
    }
  }, [faq]);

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
        onClick={() => setLocation("~/admin/faqs")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        返回 FAQ 列表
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "編輯 FAQ" : "新增 FAQ"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">分類 *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleChange("category", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="課程相關">課程相關</SelectItem>
                    <SelectItem value="報名流程">報名流程</SelectItem>
                    <SelectItem value="裝備問題">裝備問題</SelectItem>
                    <SelectItem value="安全須知">安全須知</SelectItem>
                    <SelectItem value="證照認證">證照認證</SelectItem>
                    <SelectItem value="其他問題">其他問題</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="order">排序 *</Label>
                <Input
                  id="order"
                  type="number"
                  value={formData.order}
                  onChange={(e) => handleChange("order", parseInt(e.target.value))}
                  placeholder="數字越小越靠前"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="question">問題 *</Label>
              <Input
                id="question"
                value={formData.question}
                onChange={(e) => handleChange("question", e.target.value)}
                placeholder="例如：完全不會游泳可以學自由潛水嗎？"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="answer">回答 *</Label>
              <Textarea
                id="answer"
                value={formData.answer}
                onChange={(e) => handleChange("answer", e.target.value)}
                rows={8}
                placeholder="詳細的回答內容..."
                required
              />
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("~/admin/faqs")}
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
