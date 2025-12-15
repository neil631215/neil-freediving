import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function AdminCourses() {
  const { data: courses, isLoading, refetch } = trpc.courses.listWithStats.useQuery();
  const deleteMutation = trpc.admin.courses.delete.useMutation({
    onSuccess: () => {
      toast.success("課程已刪除");
      refetch();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: number, title: string) => {
    if (confirm(`確定要刪除課程「${title}」嗎？`)) {
      deleteMutation.mutate({ id });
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
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">課程管理</h1>
          <p className="text-muted-foreground mt-1">管理所有潛水課程</p>
        </div>
        <Link href="~/admin/courses/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            新增課程
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>課程列表</CardTitle>
        </CardHeader>
        <CardContent>
          {!courses || courses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">尚無課程資料</p>
              <Link href="~/admin/courses/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  新增第一個課程
                </Button>
              </Link>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>課程名稱</TableHead>
                  <TableHead>類型</TableHead>
                  <TableHead>等級</TableHead>
                  <TableHead>價格</TableHead>
                  <TableHead>時長</TableHead>
                  <TableHead>瀏覽數</TableHead>
                  <TableHead>獨立訪客</TableHead>
                  <TableHead>精選</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium">{course.title}</TableCell>
                    <TableCell>{course.courseTypeId === 1 ? "自由潛水" : "水肺潛水"}</TableCell>
                    <TableCell>{course.level}</TableCell>
                    <TableCell>NT$ {course.price.toLocaleString()}</TableCell>
                    <TableCell>{course.duration}</TableCell>
                    <TableCell>{(course as any).views || 0}</TableCell>
                    <TableCell>{(course as any).uniqueVisitors || 0}</TableCell>
                    <TableCell>{course.featured ? "✓" : "-"}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Link href={`/admin/courses/${course.id}`}>
                        <Button variant="ghost" size="sm">
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(course.id, course.title)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
