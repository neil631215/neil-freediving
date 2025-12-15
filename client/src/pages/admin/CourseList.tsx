import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2, Eye, Copy, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function CourseList() {
  const [, setLocation] = useLocation();
  const { data: courses, isLoading } = trpc.courses.listWithStats.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.admin.courses.delete.useMutation({
    onSuccess: () => {
      toast.success("課程已刪除");
      utils.courses.list.invalidate();
      utils.courses.listWithStats.invalidate();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const duplicateMutation = trpc.admin.courses.duplicate.useMutation({
    onSuccess: () => {
      toast.success("課程已複製");
      utils.courses.list.invalidate();
      utils.courses.listWithStats.invalidate();
    },
    onError: (error: any) => {
      toast.error(`複製失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: number, title: string) => {
    if (confirm(`確定要刪除課程「${title}」嗎？`)) {
      deleteMutation.mutate({ id });
    }
  };

  const handleDuplicate = (id: number, title: string) => {
    if (confirm(`確定要複製課程「${title}」嗎？`)) {
      duplicateMutation.mutate({ id });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>課程管理</CardTitle>
          <Button onClick={() => setLocation("~/admin/courses/new")}>
            <Plus className="w-4 h-4 mr-2" />
            新增課程
          </Button>
        </CardHeader>
        <CardContent>
          {courses && courses.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>課程名稱</TableHead>
                  <TableHead>等級</TableHead>
                  <TableHead>價格</TableHead>
                  <TableHead>時長</TableHead>
                  <TableHead>瀏覽數</TableHead>
                  <TableHead>獨立訪客</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium">{course.title}</TableCell>
                    <TableCell>{course.level}</TableCell>
                    <TableCell>NT$ {course.price.toLocaleString()}</TableCell>
                    <TableCell>{course.duration}</TableCell>
                    <TableCell>{(course as any).views || 0}</TableCell>
                    <TableCell>{(course as any).uniqueVisitors || 0}</TableCell>
                    <TableCell>
                      {course.featured && (
                        <Badge variant="secondary">精選</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocation(`~/admin/courses/${course.id}/detail`)}
                        title="查看詳細"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocation(`~/admin/courses/${course.id}`)}
                        title="編輯"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocation(`~/admin/courses/${course.id}/schedules`)}
                        title="管理歸次"
                      >
                        <Calendar className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDuplicate(course.id, course.title)}
                        disabled={duplicateMutation.isPending}
                        title="複製課程"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(course.id, course.title)}
                        disabled={deleteMutation.isPending}
                        title="刪除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>尚無課程資料</p>
              <Button
                variant="link"
                onClick={() => setLocation("~/admin/courses/new")}
                className="mt-2"
              >
                立即新增第一個課程
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
