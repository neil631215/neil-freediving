import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Map, FileText, Users, Loader2, TrendingUp, HelpCircle, ClipboardList } from "lucide-react";
import { Link } from "wouter";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

export default function AdminDashboard() {
  const { data: stats, isLoading } = trpc.admin.stats.useQuery();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const cards = [
    {
      title: "課程管理",
      count: stats?.courses || 0,
      icon: BookOpen,
      link: "~/admin/courses",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "潛旅管理",
      count: stats?.trips || 0,
      icon: Map,
      link: "~/admin/trips",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "文章管理",
      count: stats?.posts || 0,
      icon: FileText,
      link: "~/admin/posts",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "學員故事",
      count: stats?.stories || 0,
      icon: Users,
      link: "~/admin/stories",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "FAQ 管理",
      count: stats?.faqs || 0,
      icon: HelpCircle,
      link: "~/admin/faqs",
      color: "text-cyan-600",
      bgColor: "bg-cyan-50",
    },
    {
      title: "報名管理",
      count: stats?.registrations || 0,
      icon: ClipboardList,
      link: "~/admin/registrations",
      color: "text-pink-600",
      bgColor: "bg-pink-50",
    },
  ];

  // 內容分布數據
  const contentData = [
    { name: "課程", value: stats?.courses || 0, color: "#2563eb" },
    { name: "潛旅", value: stats?.trips || 0, color: "#16a34a" },
    { name: "文章", value: stats?.posts || 0, color: "#9333ea" },
    { name: "故事", value: stats?.stories || 0, color: "#ea580c" },
  ];

  // 內容趨勢數據（模擬數據，實際應從資料庫獲取）
  const trendData = [
    { month: "1月", courses: 2, trips: 1, posts: 3 },
    { month: "2月", courses: 3, trips: 2, posts: 4 },
    { month: "3月", courses: 2, trips: 1, posts: 5 },
    { month: "4月", courses: 4, trips: 3, posts: 6 },
    { month: "5月", courses: 3, trips: 2, posts: 4 },
    { month: "6月", courses: 2, trips: 1, posts: 3 },
  ];

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">管理後台</h1>
        <p className="text-muted-foreground mt-2">歡迎回來，管理您的網站內容</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.title} href={card.link}>
              <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {card.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${card.bgColor}`}>
                    <Icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{card.count}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    點擊進入管理
                  </p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              內容分布
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={contentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {contentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              內容趨勢
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="courses" fill="#2563eb" name="課程" />
                <Bar dataKey="trips" fill="#16a34a" name="潛旅" />
                <Bar dataKey="posts" fill="#9333ea" name="文章" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>快速操作</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="~/admin/courses/new">
              <div className="p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors">
                <p className="font-medium">新增課程</p>
                <p className="text-sm text-muted-foreground">建立新的潛水課程</p>
              </div>
            </Link>
            <Link href="~/admin/trips/new">
              <div className="p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors">
                <p className="font-medium">新增潛旅</p>
                <p className="text-sm text-muted-foreground">建立新的潛旅行程</p>
              </div>
            </Link>
            <Link href="~/admin/posts/new">
              <div className="p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors">
                <p className="font-medium">撰寫文章</p>
                <p className="text-sm text-muted-foreground">發布新的部落格文章</p>
              </div>
            </Link>
            <Link href="~/admin/stories/new">
              <div className="p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors">
                <p className="font-medium">新增學員故事</p>
                <p className="text-sm text-muted-foreground">分享學員的學習歷程</p>
              </div>
            </Link>
            <Link href="~/admin/faqs/new">
              <div className="p-3 rounded-lg border hover:bg-accent cursor-pointer transition-colors">
                <p className="font-medium">新增 FAQ</p>
                <p className="text-sm text-muted-foreground">新增常見問題與解答</p>
              </div>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>系統資訊</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">網站狀態</span>
              <span className="text-sm font-medium text-green-600">運行中</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">總內容數</span>
              <span className="text-sm font-medium">
                {(stats?.courses || 0) + (stats?.trips || 0) + (stats?.posts || 0) + (stats?.stories || 0)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">最後更新</span>
              <span className="text-sm font-medium">{new Date().toLocaleDateString('zh-TW')}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
