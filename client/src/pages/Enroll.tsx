import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function Enroll() {
  const [, navigate] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const courseIdParam = searchParams.get("courseId");

  const { data: courses, isLoading: coursesLoading } = trpc.courses.list.useQuery();
  const enrollMutation = trpc.registrations.create.useMutation();

  const [formData, setFormData] = useState({
    relatedId: courseIdParam ? parseInt(courseIdParam) : 0,
    name: "",
    email: "",
    phone: "",
    lineId: "",
    experience: "",
    message: "",
  });

  useEffect(() => {
    if (courseIdParam) {
      setFormData((prev) => ({ ...prev, relatedId: parseInt(courseIdParam) }));
    }
  }, [courseIdParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.relatedId === 0) {
      toast.error("請選擇課程");
      return;
    }

    try {
      await enrollMutation.mutateAsync({
        type: "course" as const,
        ...formData,
      });
      toast.success("報名成功!我們會盡快與您聯繫。");
      navigate("/");
    } catch (error) {
      toast.error("報名失敗,請稍後再試");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[
          { label: "課程總覽", href: "/courses" },
          { label: "課程報名" }
        ]} />
      </div>

      <section className="py-16">
        <div className="container max-w-3xl">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold mb-4">課程報名</h1>
            <p className="text-muted-foreground">
              請填寫以下資訊,我們會盡快與您聯繫確認課程細節。
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>報名表單</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Course Selection */}
                <div className="space-y-2">
                  <Label htmlFor="courseId">選擇課程 *</Label>
                  {coursesLoading ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>載入課程中...</span>
                    </div>
                  ) : (
                    <Select
                      value={formData.relatedId.toString()}
                      onValueChange={(value) =>
                        setFormData({ ...formData, relatedId: parseInt(value) })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="請選擇課程" />
                      </SelectTrigger>
                      <SelectContent>
                        {courses?.map((course) => (
                          <SelectItem key={course.id} value={course.id.toString()}>
                            {course.title} - NT$ {course.price.toLocaleString()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Personal Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">姓名 *</Label>
                    <Input
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lineId">LINE ID</Label>
                    <Input
                      id="lineId"
                      value={formData.lineId}
                      onChange={(e) =>
                        setFormData({ ...formData, lineId: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">電子郵件 *</Label>
                    <Input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">聯絡電話</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* Additional Info */}
                <div className="space-y-2">
                  <Label htmlFor="experience">潛水經驗</Label>
                  <Textarea
                    id="experience"
                    placeholder="請說明您是否有自由潛水或水肺潛水經驗"
                    value={formData.experience}
                    onChange={(e) =>
                      setFormData({ ...formData, experience: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">其他備註</Label>
                  <Textarea
                    id="message"
                    placeholder="其他想告訴我們的事項"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={enrollMutation.isPending}
                >
                  {enrollMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      提交中...
                    </>
                  ) : (
                    "提交報名"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
}
