import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Loader2 } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function Contact() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1]);
  const courseSlug = searchParams.get("course");
  const tripSlug = searchParams.get("trip");

  const [formData, setFormData] = useState<{
    type: "course" | "trip" | "inquiry";
    name: string;
    email: string;
    phone: string;
    lineId: string;
    experience: string;
    message: string;
    source: string;
  }>({
    type: courseSlug ? "course" : tripSlug ? "trip" : "inquiry",
    name: "",
    email: "",
    phone: "",
    lineId: "",
    experience: "",
    message: "",
    source: "",
  });

  const createRegistration = trpc.registrations.create.useMutation({
    onSuccess: () => {
      toast.success("報名成功！我們會盡快與您聯絡。");
      setFormData({
        type: "inquiry",
        name: "",
        email: "",
        phone: "",
        lineId: "",
        experience: "",
        message: "",
        source: "",
      });
    },
    onError: (error) => {
      toast.error("報名失敗，請稍後再試。");
      console.error(error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email) {
      toast.error("請填寫必填欄位");
      return;
    }

    createRegistration.mutate(formData);
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "聯絡我們" }]} />
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-secondary py-20 mt-4">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            聯絡我們
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            有任何問題或想報名課程？歡迎與我們聯絡
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>報名/諮詢表單</CardTitle>
                  <CardDescription>
                    填寫以下資訊，我們會盡快與您聯絡
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Type */}
                    <div className="space-y-2">
                      <Label htmlFor="type">諮詢類型 *</Label>
                      <Select
                        value={formData.type}
                        onValueChange={(value) => handleChange("type", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="選擇諮詢類型" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="course">課程報名</SelectItem>
                          <SelectItem value="trip">潛旅預約</SelectItem>
                          <SelectItem value="inquiry">一般諮詢</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Name */}
                    <div className="space-y-2">
                      <Label htmlFor="name">姓名 *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleChange("name", e.target.value)}
                        placeholder="請輸入您的姓名"
                        required
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        placeholder="your@email.com"
                        required
                      />
                    </div>

                    {/* Phone */}
                    <div className="space-y-2">
                      <Label htmlFor="phone">電話</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        placeholder="0912-345-678"
                      />
                    </div>

                    {/* LINE ID */}
                    <div className="space-y-2">
                      <Label htmlFor="lineId">LINE ID</Label>
                      <Input
                        id="lineId"
                        value={formData.lineId}
                        onChange={(e) => handleChange("lineId", e.target.value)}
                        placeholder="您的 LINE ID"
                      />
                    </div>

                    {/* Experience */}
                    <div className="space-y-2">
                      <Label htmlFor="experience">潛水經驗</Label>
                      <Textarea
                        id="experience"
                        value={formData.experience}
                        onChange={(e) => handleChange("experience", e.target.value)}
                        placeholder="請簡述您的潛水經驗（如：完全新手、已有證照等）"
                        rows={3}
                      />
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <Label htmlFor="message">訊息/需求</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => handleChange("message", e.target.value)}
                        placeholder="請告訴我們您的需求或問題"
                        rows={4}
                      />
                    </div>

                    {/* Source */}
                    <div className="space-y-2">
                      <Label htmlFor="source">如何得知我們？</Label>
                      <Input
                        id="source"
                        value={formData.source}
                        onChange={(e) => handleChange("source", e.target.value)}
                        placeholder="例如：朋友推薦、Google 搜尋、Facebook 等"
                      />
                    </div>

                    {/* Submit */}
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full"
                      disabled={createRegistration.isPending}
                    >
                      {createRegistration.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          送出中...
                        </>
                      ) : (
                        "送出"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>聯絡資訊</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Phone className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">電話</p>
                      <p className="text-sm text-muted-foreground">+886 912-345-678</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Mail className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">info@neilfreediving.com</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">地址</p>
                      <p className="text-sm text-muted-foreground">台北市中正區潛水路 123 號</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>營業時間</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">週一至週五</span>
                      <span className="font-medium">10:00 - 20:00</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">週六至週日</span>
                      <span className="font-medium">09:00 - 18:00</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
