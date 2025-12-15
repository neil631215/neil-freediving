import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Activity, Eye, TrendingUp, Users } from "lucide-react";

export default function SystemInfo() {
  const { data: stats, isLoading } = trpc.analytics.getStats.useQuery();

  if (isLoading) {
    return (
      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-6">系統資訊</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded animate-pulse w-24" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded animate-pulse w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-6">系統資訊</h1>

      {/* 統計卡片 */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">總瀏覽數</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalViews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">所有時間</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">今日瀏覽</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.todayViews.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">今天的瀏覽量</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">獨立訪客</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.uniqueVisitors.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">不重複 IP 數量</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均瀏覽</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.uniqueVisitors && stats.uniqueVisitors > 0
                ? (stats.totalViews / stats.uniqueVisitors).toFixed(1)
                : "0"}
            </div>
            <p className="text-xs text-muted-foreground">每位訪客的平均頁面數</p>
          </CardContent>
        </Card>
      </div>

      {/* 熱門頁面 */}
      <Card>
        <CardHeader>
          <CardTitle>熱門頁面</CardTitle>
          <CardDescription>瀏覽量最高的頁面 (前 10 名)</CardDescription>
        </CardHeader>
        <CardContent>
          {stats?.topPages && stats.topPages.length > 0 ? (
            <div className="space-y-4">
              {stats.topPages.map((page, index) => (
                <div key={page.path} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{page.path}</p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {page.views.toLocaleString()} 次瀏覽
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">尚無瀏覽記錄</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
