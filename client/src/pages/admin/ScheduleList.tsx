import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Pencil, Trash2, ArrowLeft, Calendar } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";

export default function ScheduleList() {
  const { courseId } = useParams<{ courseId: string }>();
  const [, setLocation] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    startDate: "",
    endDate: "",
    maxStudents: 10,
    status: "available" as "available" | "full" | "waitlist",
  });

  const { data: course } = trpc.courses.getById.useQuery(
    { id: parseInt(courseId || "0") },
    { enabled: !!courseId }
  );

  const { data: schedules, isLoading } = trpc.schedules.byCourse.useQuery(
    { courseId: parseInt(courseId || "0") },
    { enabled: !!courseId }
  );

  const utils = trpc.useUtils();

  const createMutation = trpc.admin.schedules.create.useMutation({
    onSuccess: () => {
      toast.success("開課梯次已建立");
      utils.schedules.byCourse.invalidate();
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`建立失敗: ${error.message}`);
    },
  });

  const updateMutation = trpc.admin.schedules.update.useMutation({
    onSuccess: () => {
      toast.success("開課梯次已更新");
      utils.schedules.byCourse.invalidate();
      setIsDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`更新失敗: ${error.message}`);
    },
  });

  const deleteMutation = trpc.admin.schedules.delete.useMutation({
    onSuccess: () => {
      toast.success("開課梯次已刪除");
      utils.schedules.byCourse.invalidate();
    },
    onError: (error: any) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      startDate: "",
      endDate: "",
      maxStudents: 10,
      status: "available",
    });
    setEditingSchedule(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      courseId: parseInt(courseId!),
      startDate: new Date(formData.startDate),
      endDate: formData.endDate ? new Date(formData.endDate) : undefined,
      maxStudents: formData.maxStudents,
      status: formData.status,
    };

    if (editingSchedule) {
      updateMutation.mutate({
        id: editingSchedule.id,
        ...data,
      });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (schedule: any) => {
    setEditingSchedule(schedule);
    setFormData({
      startDate: format(new Date(schedule.startDate), "yyyy-MM-dd'T'HH:mm"),
      endDate: schedule.endDate ? format(new Date(schedule.endDate), "yyyy-MM-dd'T'HH:mm") : "",
      maxStudents: schedule.maxStudents,
      status: schedule.status,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("確定要刪除此開課梯次嗎？")) {
      deleteMutation.mutate({ id });
    }
  };

  const getStatusBadge = (schedule: any) => {
    const remaining = schedule.maxStudents - schedule.currentStudents;
    
    if (schedule.status === "full" || remaining === 0) {
      return <Badge variant="destructive">額滿</Badge>;
    } else if (schedule.status === "waitlist") {
      return <Badge variant="secondary">候補中</Badge>;
    } else if (remaining <= 3) {
      return <Badge variant="outline" className="border-orange-500 text-orange-500">即將額滿</Badge>;
    } else {
      return <Badge variant="default">開放報名</Badge>;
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
      <Button
        variant="ghost"
        className="mb-4"
        onClick={() => setLocation("~/admin/courses")}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        返回課程列表
      </Button>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>開課梯次管理</CardTitle>
            {course && (
              <p className="text-sm text-muted-foreground mt-1">
                課程：{course.title}
              </p>
            )}
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                新增梯次
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingSchedule ? "編輯梯次" : "新增梯次"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">開課日期 *</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">結束日期</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="maxStudents">名額上限 *</Label>
                  <Input
                    id="maxStudents"
                    type="number"
                    min="1"
                    value={formData.maxStudents}
                    onChange={(e) => setFormData({ ...formData, maxStudents: parseInt(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">報名狀態 *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">開放報名</SelectItem>
                      <SelectItem value="full">已額滿</SelectItem>
                      <SelectItem value="waitlist">候補中</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      resetForm();
                    }}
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
                    {editingSchedule ? "更新" : "建立"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {schedules && schedules.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>開課日期</TableHead>
                  <TableHead>結束日期</TableHead>
                  <TableHead>報名人數</TableHead>
                  <TableHead>名額上限</TableHead>
                  <TableHead>剩餘名額</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedules.map((schedule) => {
                  const remaining = schedule.maxStudents - schedule.currentStudents;
                  return (
                    <TableRow key={schedule.id}>
                      <TableCell>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                          {format(new Date(schedule.startDate), "yyyy/MM/dd HH:mm", { locale: zhTW })}
                        </div>
                      </TableCell>
                      <TableCell>
                        {schedule.endDate
                          ? format(new Date(schedule.endDate), "yyyy/MM/dd HH:mm", { locale: zhTW })
                          : "-"}
                      </TableCell>
                      <TableCell>{schedule.currentStudents}</TableCell>
                      <TableCell>{schedule.maxStudents}</TableCell>
                      <TableCell className={remaining <= 3 ? "text-orange-500 font-medium" : ""}>
                        {remaining}
                      </TableCell>
                      <TableCell>{getStatusBadge(schedule)}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(schedule)}
                          title="編輯"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(schedule.id)}
                          disabled={deleteMutation.isPending}
                          title="刪除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>尚無開課梯次</p>
              <Button
                variant="link"
                onClick={() => setIsDialogOpen(true)}
                className="mt-2"
              >
                立即新增第一個梯次
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
