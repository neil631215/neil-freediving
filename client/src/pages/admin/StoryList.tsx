import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function StoryList() {
  const [, setLocation] = useLocation();
  const { data: stories, isLoading } = trpc.stories.list.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.admin.stories.delete.useMutation({
    onSuccess: () => {
      toast.success("學員故事已刪除");
      utils.stories.list.invalidate();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: number, studentName: string) => {
    if (confirm(`確定要刪除學員「${studentName}」的故事嗎？`)) {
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
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>學員故事管理</CardTitle>
          <Button onClick={() => setLocation("~/admin/stories/new")}>
            <Plus className="w-4 h-4 mr-2" />
            新增學員故事
          </Button>
        </CardHeader>
        <CardContent>
          {stories && stories.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>學員姓名</TableHead>
                  <TableHead>標題</TableHead>
                  <TableHead>發布日期</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stories.map((story) => (
                  <TableRow key={story.id}>
                    <TableCell className="font-medium">{story.studentName}</TableCell>
                    <TableCell>{story.title}</TableCell>
                    <TableCell>
                      {new Date(story.createdAt).toLocaleDateString("zh-TW")}
                    </TableCell>
                    <TableCell>
                      {story.featured && (
                        <Badge variant="secondary">精選</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocation(`~/admin/stories/${story.id}`)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(story.id, story.studentName)}
                        disabled={deleteMutation.isPending}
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
              <p>尚無學員故事</p>
              <Button
                variant="link"
                onClick={() => setLocation("~/admin/stories/new")}
                className="mt-2"
              >
                立即新增第一個學員故事
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
