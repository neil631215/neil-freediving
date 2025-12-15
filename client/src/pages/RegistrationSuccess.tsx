import { useEffect, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CheckCircle2, Calendar, Download, Home, Mail, Phone, MapPin, Clock, Users } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
// html2canvas removed - using window.print() instead

export default function RegistrationSuccess() {
  // 使用 window.location.search 來正確讀取 URL 參數
  const searchParams = new URLSearchParams(window.location.search);
  const registrationId = searchParams.get("id");

  // 暫時使用模擬資料，後續實作 API
  const [registration, setRegistration] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 模擬 API 請求
    setTimeout(() => {
      setRegistration({
        id: Number(registrationId),
        type: "course",
        itemTitle: "自由潛水 AIDA2 證照班 | 假日班",
        scheduleDate: new Date("2025-12-20"),
        participantCount: 1,
        totalPrice: 9000,
        name: "張三",
        email: "example@email.com",
        phone: "0912-345-678",
        paymentStatus: "pending",
      });
      setIsLoading(false);
    }, 500);
  }, [registrationId]);

  // 如果沒有 registrationId，顯示錯誤
  if (!registrationId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12">
        <div className="container max-w-2xl">
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-600">找不到報名資訊</CardTitle>
              <CardDescription>請確認您的報名連結是否正確</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/">
                <Button>
                  <Home className="mr-2 h-4 w-4" />
                  返回首頁
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12">
        <div className="container max-w-2xl">
          <Card>
            <CardContent className="py-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">載入報名資訊中...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-12">
        <div className="container max-w-2xl">
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-600">找不到報名記錄</CardTitle>
              <CardDescription>此報名記錄不存在或已被刪除</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/">
                <Button>
                  <Home className="mr-2 h-4 w-4" />
                  返回首頁
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleAddToCalendar = () => {
    if (!registration || !registration.scheduleDate) return;

    const startDate = new Date(registration.scheduleDate);
    // 設定開課時間為早上 9:00
    startDate.setHours(9, 0, 0, 0);
    // 設定結束時間為下午 5:00（假設課程 8 小時）
    const endDate = new Date(startDate);
    endDate.setHours(17, 0, 0, 0);

    // 格式化日期為 iCalendar 格式 (YYYYMMDDTHHMMSS)
    const formatDate = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const seconds = String(date.getSeconds()).padStart(2, "0");
      return `${year}${month}${day}T${hours}${minutes}${seconds}`;
    };

    // 建立 .ics 檔案內容
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Neil Freediving//Registration//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `DTSTAMP:${formatDate(new Date())}`,
      `UID:registration-${registration.id}@neilfreediving.com`,
      `SUMMARY:${registration.itemTitle}`,
      `DESCRIPTION:報名編號：#${registration.id.toString().padStart(6, "0")}\\n報名人數：${registration.participantCount} 位\\n金額：NT$ ${registration.totalPrice.toLocaleString()}\\n\\n請記得攜帶泳衣、毛巾和輕鬆愉快的心情！`,
      "LOCATION:Neil Freediving 教學中心",
      "STATUS:CONFIRMED",
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:提醒：明天將進行 ${registration.itemTitle}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    // 建立 Blob 並下載
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `neil-freediving-報名-${registration.id}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadReceipt = () => {
    // 使用列印功能作為替代方案
    // 使用者可以在列印對話框中選擇「另存為 PDF」或截圖
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-12">
        <div className="container max-w-4xl">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-6">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
            <h1 className="text-4xl font-bold mb-4">報名成功！</h1>
            <p className="text-xl text-blue-100">
              感謝您的報名，我們已收到您的申請
            </p>
          </div>
        </div>
      </div>

      <div className="container max-w-4xl py-12">
        <Breadcrumb
          items={[
            { label: "首頁", href: "/" },
            { label: "報名成功" },
          ]}
        />

        <div id="registration-receipt" className="mt-8 space-y-6">
          {/* 報名編號 */}
          <Card>
            <CardHeader>
              <CardTitle>報名編號</CardTitle>
              <CardDescription>請保存此編號以便查詢</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <span className="text-2xl font-mono font-bold text-blue-600">
                  #{registration.id.toString().padStart(6, "0")}
                </span>
                <Badge variant="outline" className="text-sm">
                  {registration.paymentStatus === "paid" ? "已付款" : "待付款"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* 課程資訊 */}
          <Card>
            <CardHeader>
              <CardTitle>課程資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">
                  {registration.type === "course" ? "課程名稱" : "潛旅名稱"}
                </h3>
                <p className="text-gray-700">{registration.itemTitle}</p>
              </div>

              {registration.scheduleDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-medium">開課日期</p>
                    <p className="text-gray-600">
                      {new Date(registration.scheduleDate).toLocaleDateString("zh-TW", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        weekday: "long",
                      })}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium">報名人數</p>
                  <p className="text-gray-600">{registration.participantCount} 位</p>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between text-lg">
                <span className="font-semibold">總金額</span>
                <span className="text-2xl font-bold text-blue-600">
                  NT$ {registration.totalPrice.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* 聯絡資訊 */}
          <Card>
            <CardHeader>
              <CardTitle>您的聯絡資訊</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">
                    {registration.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{registration.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-gray-600">
                <Mail className="h-4 w-4" />
                <span>{registration.email}</span>
              </div>

              {registration.phone && (
                <div className="flex items-center gap-3 text-gray-600">
                  <Phone className="h-4 w-4" />
                  <span>{registration.phone}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 付款說明 */}
          {registration.paymentStatus !== "paid" && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="text-orange-800">付款說明</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-gray-700">
                <p>請於 3 天內完成匯款，以確保您的報名資格：</p>
                <div className="bg-white p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">銀行代碼</span>
                    <span className="font-mono font-semibold">822</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">帳號</span>
                    <span className="font-mono font-semibold">1234-5678-9012</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">戶名</span>
                    <span className="font-semibold">Neil Freediving</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg">
                    <span className="font-semibold">匯款金額</span>
                    <span className="font-bold text-orange-600">
                      NT$ {registration.totalPrice.toLocaleString()}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-gray-600">
                  ※ 匯款後請將匯款證明截圖傳送至 LINE 官方帳號或 Email，我們會盡快為您確認
                </p>
              </CardContent>
            </Card>
          )}

          {/* 課前準備 */}
          <Card>
            <CardHeader>
              <CardTitle>課前準備清單</CardTitle>
              <CardDescription>請在上課前準備以下物品</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>泳衣、泳褲</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>毛巾、盥洗用品</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>防曬用品（戶外課程）</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>個人藥品（如有需要）</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>輕鬆愉快的心情！</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* 操作按鈕 */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              className="flex-1"
              onClick={handleAddToCalendar}
            >
              <Calendar className="mr-2 h-5 w-5" />
              加入行事曆
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={handleDownloadReceipt}
            >
              <Download className="mr-2 h-5 w-5" />
              列印/下載報名單
            </Button>
          </div>

          {/* 聯絡我們 */}
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <CardContent className="py-6">
              <p className="text-center text-gray-700 mb-4">
                如有任何問題，歡迎隨時與我們聯絡
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="outline" asChild>
                  <a href="tel:+886912345678">
                    <Phone className="mr-2 h-4 w-4" />
                    電話聯絡
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="mailto:info@neilfreediving.com">
                    <Mail className="mr-2 h-4 w-4" />
                    Email 聯絡
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 返回首頁 */}
          <div className="text-center">
            <Link href="/">
              <Button variant="ghost" size="lg">
                <Home className="mr-2 h-5 w-5" />
                返回首頁
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
