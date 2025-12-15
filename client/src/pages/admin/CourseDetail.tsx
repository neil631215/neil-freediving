import { useState } from "react";
import { useParams, Link } from "wouter";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function CourseDetail() {
  const params = useParams();
  const courseId = parseInt(params.id || "0");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);

  const { data: course, isLoading: courseLoading } = trpc.courses.getById.useQuery({ id: courseId });
  const { data: schedules, isLoading: schedulesLoading, refetch } = trpc.admin.schedules.list.useQuery({ courseId });

  const createMutation = trpc.admin.schedules.create.useMutation({
    onSuccess: () => {
      toast.success("梯次已建立");
      setDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.schedules.update.useMutation({
    onSuccess: () => {
      toast.success("梯次已更新");
      setDialogOpen(false);
      setEditingSchedule(null);
      refetch();
    },
    onError: (error) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  const deleteMutation = trpc.admin.schedules.delete.useMutation({
    onSuccess: () => {
      toast.success("梯次已刪除");
      refetch();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data = {
      courseId,
      startDate: new Date(formData.get("startDate") as string),
      endDate: formData.get("endDate") ? new Date(formData.get("endDate") as string) : undefined,
      maxStudents: parseInt(formData.get("maxStudents") as string),
      status: formData.get("status") as "available" | "full" | "waitlist",
    };

    if (editingSchedule) {
      updateMutation.mutate({ id: editingSchedule.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("確定要刪除這個梯次嗎？")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleEdit = (schedule: any) => {
    setEditingSchedule(schedule);
    setDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      available: "default",
      full: "secondary",
      waitlist: "outline",
    };
    const labels: Record<string, string> = {
      available: "開放報名",
      full: "額滿",
      waitlist: "候補中",
    };
    return <Badge variant={variants[status] || "outline"}>{labels[status] || status}</Badge>;
  };

  if (courseLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container py-8">
        <p className="text-center text-muted-foreground">課程不存在</p>
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      {/* 標題與返回按鈕 */}
      <div className="flex items-center gap-4">
        <Link href="~/admin/courses">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{course.title}</h1>
          <p className="text-muted-foreground mt-1">{course.level} - {course.duration}</p>
        </div>
        <Link href={`~/admin/courses/${courseId}/edit`}>
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            編輯課程
          </Button>
        </Link>
      </div>

      {/* 課程資訊 */}
      <Card>
        <CardHeader>
          <CardTitle>課程資訊</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">價格</p>
              <p className="text-lg font-semibold">NT$ {course.price.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">時長</p>
              <p className="text-lg font-semibold">{course.duration}</p>
            </div>
          </div>
          {course.description && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">課程描述</p>
              <p className="text-sm whitespace-pre-wrap">{course.description}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 梯次管理 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>課程梯次</CardTitle>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingSchedule(null);
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                新增梯次
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingSchedule ? "編輯梯次" : "新增梯次"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="startDate">開始日期 *</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    required
                    defaultValue={editingSchedule?.startDate ? new Date(editingSchedule.startDate).toISOString().split('T')[0] : ""}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">結束日期</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    defaultValue={editingSchedule?.endDate ? new Date(editingSchedule.endDate).toISOString().split('T')[0] : ""}
                  />
                </div>
                <div>
                  <Label htmlFor="maxStudents">最大人數 *</Label>
                  <Input
                    id="maxStudents"
                    name="maxStudents"
                    type="number"
                    required
                    min="1"
                    defaultValue={editingSchedule?.maxStudents || 10}
                  />
                </div>
                <div>
                  <Label htmlFor="status">狀態 *</Label>
                  <Select name="status" defaultValue={editingSchedule?.status || "available"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">開放報名</SelectItem>
                      <SelectItem value="full">額滿</SelectItem>
                      <SelectItem value="waitlist">候補中</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    setDialogOpen(false);
                    setEditingSchedule(null);
                  }}>
                    取消
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editingSchedule ? "更新" : "建立"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {schedulesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : !schedules || schedules.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">尚無梯次資料</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>開始日期</TableHead>
                  <TableHead>結束日期</TableHead>
                  <TableHead>報名人數</TableHead>
                  <TableHead>最大人數</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((schedule) => (
                  <TableRow key={schedule.id}>
                    <TableCell>
                      {new Date(schedule.startDate).toLocaleDateString("zh-TW")}
                    </TableCell>
                    <TableCell>
                      {schedule.endDate ? new Date(schedule.endDate).toLocaleDateString("zh-TW") : "-"}
                    </TableCell>
                    <TableCell>{schedule.currentStudents}</TableCell>
                    <TableCell>{schedule.maxStudents}</TableCell>
                    <TableCell>{getStatusBadge(schedule.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(schedule)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(schedule.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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
