import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Users, AlertCircle, Check, Tag } from "lucide-react";
import { formatPrice, getDiscountDescription } from "@shared/priceCalculator";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function Register() {
  // 使用 window.location.search 來正確讀取 URL 參數
  const searchParams = new URLSearchParams(window.location.search);
  const type = searchParams.get("type") as "course" | "trip" | null;
  const courseId = searchParams.get("courseId");
  const scheduleId = searchParams.get("scheduleId");
  const tripId = searchParams.get("tripId");

  const [participantCount, setParticipantCount] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    lineId: "",
    experience: "",
    message: "",
  });

  // 獲取課程或潛旅資訊
  // 注意：courseId 實際上是 slug，不是 ID
  const { data: course, isLoading: courseLoading } = trpc.courses.getBySlug.useQuery(
    { slug: courseId || "" },
    { enabled: type === "course" && !!courseId }
  );

  const { data: schedule, isLoading: scheduleLoading } = trpc.schedules.byCourse.useQuery(
    { courseId: course?.id || 0 },
    { enabled: type === "course" && !!course }
  );

  const { data: trip, isLoading: tripLoading } = trpc.trips.getBySlug.useQuery(
    { slug: tripId || "" },
    { enabled: type === "trip" && !!tripId }
  );

  // 計算價格
  const { data: priceInfo } = trpc.registrations.calculatePrice.useQuery(
    {
      type: type || "course",
      id: type === "course" ? (course?.id || 0) : (trip?.id || 0),
      scheduleId: scheduleId ? parseInt(scheduleId) : undefined,
      participantCount,
    },
    { enabled: (type === "course" && !!course) || (type === "trip" && !!trip) }
  );

  const [, navigate] = useLocation();

  const createRegistration = trpc.registrations.create.useMutation({
    onSuccess: (data) => {
      toast.success("報名成功！正在跳轉至確認頁面...");
      // 導向確認頁面，傳遞報名 ID
      navigate(`/registration-success?id=${data.id}`);
    },
    onError: (error) => {
      toast.error(error.message || "報名失敗，請稍後再試");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!type) {
      toast.error("報名類型錯誤");
      return;
    }

    createRegistration.mutate({
      type,
      relatedId: type === "trip" ? (trip?.id || 0) : (course?.id || 0),
      scheduleId: scheduleId ? parseInt(scheduleId) : undefined,
      participantCount,
      ...formData,
    });
  };

  // 計算剩餘名額
  const getAvailableSlots = () => {
    if (type === "course" && schedule) {
      const selectedSchedule = schedule.find((s) => s.id === parseInt(scheduleId || "0"));
      if (selectedSchedule) {
        return selectedSchedule.maxStudents - selectedSchedule.currentStudents;
      }
    } else if (type === "trip" && trip) {
      return trip.maxParticipants - trip.currentParticipants;
    }
    return 0;
  };

  const availableSlots = getAvailableSlots();
  const isFullyBooked = availableSlots <= 0;

  // 顯示載入狀態
  if (courseLoading || scheduleLoading || tripLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">載入中...</p>
        </div>
      </div>
    );
  }

  // 檢查是否有必要的參數
  if (!type || (!courseId && !tripId)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>報名資訊錯誤</CardTitle>
            <CardDescription>請從課程或潛旅頁面進入報名</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                返回首頁
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 檢查課程或潛旅是否存在
  if (type === "course" && !course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>課程不存在</CardTitle>
            <CardDescription>找不到指定的課程，請確認連結是否正確</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/courses">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                返回課程列表
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (type === "trip" && !trip) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>潛旅不存在</CardTitle>
            <CardDescription>找不到指定的潛旅，請確認連結是否正確</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/trips">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                返回潛旅列表
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const itemTitle = type === "course" ? course?.title : trip?.title;
  const itemPrice = type === "course" ? course?.price : trip?.price;

  // 麵包屑導覽項目
  const breadcrumbItems = type === "course"
    ? [
        { label: "課程總覽", href: "/courses" },
        { label: course?.title || "課程", href: `/courses/${course?.slug}` },
        { label: "報名" }
      ]
    : [
        { label: "潛旅行程", href: "/trips" },
        { label: trip?.title || "潛旅", href: `/trips/${trip?.slug}` },
        { label: "報名" }
      ];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container max-w-4xl">
        {/* 麵包屑導覽 */}
        <div className="mb-6">
          <Breadcrumb items={breadcrumbItems} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* 左側：報名表單 */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>報名資訊</CardTitle>
                <CardDescription>{itemTitle}</CardDescription>
              </CardHeader>
              <CardContent>
                {isFullyBooked ? (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      很抱歉，此{type === "course" ? "課程梯次" : "潛旅"}已額滿。
                      請選擇其他梯次或聯絡我們加入候補名單。
                    </AlertDescription>
                  </Alert>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* 人數選擇 */}
                    <div className="space-y-2">
                      <Label htmlFor="participantCount">
                        報名人數
                        <span className="text-sm text-muted-foreground ml-2">
                          （剩餘名額：{availableSlots} 位）
                        </span>
                      </Label>
                      <div className="flex items-center gap-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => setParticipantCount(Math.max(1, participantCount - 1))}
                          disabled={participantCount <= 1}
                        >
                          -
                        </Button>
                        <Input
                          id="participantCount"
                          type="number"
                          min="1"
                          max={availableSlots}
                          value={participantCount}
                          onChange={(e) =>
                            setParticipantCount(
                              Math.min(availableSlots, Math.max(1, parseInt(e.target.value) || 1))
                            )
                          }
                          className="w-20 text-center"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            setParticipantCount(Math.min(availableSlots, participantCount + 1))
                          }
                          disabled={participantCount >= availableSlots}
                        >
                          +
                        </Button>
                        <Users className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>

                    {/* 基本資訊 */}
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        姓名 <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="請輸入您的姓名"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="email">
                          Email <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="your@email.com"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">聯絡電話</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="0912-345-678"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lineId">LINE ID</Label>
                      <Input
                        id="lineId"
                        value={formData.lineId}
                        onChange={(e) => setFormData({ ...formData, lineId: e.target.value })}
                        placeholder="方便我們快速聯絡您"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="experience">潛水經驗</Label>
                      <Textarea
                        id="experience"
                        value={formData.experience}
                        onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                        placeholder="請簡述您的潛水經驗（選填）"
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">備註訊息</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="有任何問題或特殊需求請告訴我們"
                        rows={3}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={createRegistration.isPending}
                    >
                      {createRegistration.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          送出中...
                        </>
                      ) : (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          確認報名
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 右側：價格資訊 */}
          <div className="space-y-4">
            {/* 庫存狀態 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">名額狀態</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">剩餘名額</span>
                  <Badge variant={availableSlots > 5 ? "default" : "destructive"}>
                    {availableSlots} / {type === "course" && schedule ? schedule.find((s) => s.id === parseInt(scheduleId || "0"))?.maxStudents : trip?.maxParticipants} 位
                  </Badge>
                </div>
                {availableSlots <= 5 && availableSlots > 0 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm">
                      名額即將額滿，請盡快報名！
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* 價格資訊 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">費用明細</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {priceInfo && (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">原價</span>
                        <span className={priceInfo.discountType !== "none" ? "line-through text-muted-foreground" : ""}>
                          {formatPrice(priceInfo.originalPrice)}
                        </span>
                      </div>

                      {priceInfo.discountType !== "none" && (
                        <>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">優惠價</span>
                            <span className="text-primary font-semibold">
                              {formatPrice(priceInfo.finalPrice)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4 text-primary" />
                            <span className="text-sm text-primary font-medium">
                              {getDiscountDescription(priceInfo)}
                            </span>
                          </div>
                        </>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">人數</span>
                        <span>× {participantCount}</span>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">總計</span>
                        <span className="text-2xl font-bold text-primary">
                          {formatPrice(priceInfo.finalPrice * participantCount)}
                        </span>
                      </div>
                      {priceInfo.savings > 0 && (
                        <p className="text-sm text-muted-foreground mt-1 text-right">
                          已省下 {formatPrice(priceInfo.savings * participantCount)}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* 注意事項 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">報名須知</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-muted-foreground">
                <p>• 報名後我們會盡快與您聯絡確認</p>
                <p>• 請確保提供的聯絡資訊正確</p>
                <p>• 費用需於確認後 3 天內完成匯款</p>
                <p>• 詳細退費規定請參考課程說明</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
