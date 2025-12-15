import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function PostList() {
  const [, setLocation] = useLocation();
  const { data: posts, isLoading } = trpc.post.listWithStats.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.admin.posts.delete.useMutation({
    onSuccess: () => {
      toast.success("文章已刪除");
      utils.post.listWithStats.invalidate();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: number, title: string) => {
    if (confirm(`確定要刪除文章「${title}」嗎？`)) {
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
          <CardTitle>文章管理</CardTitle>
          <Button onClick={() => setLocation("~/admin/posts/new")}>
            <Plus className="w-4 h-4 mr-2" />
            新增文章
          </Button>
        </CardHeader>
        <CardContent>
          {posts && posts.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>文章標題</TableHead>
                  <TableHead>分類</TableHead>
                  <TableHead>發布日期</TableHead>
                  <TableHead>瀏覽數</TableHead>
                  <TableHead>獨立訪客</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posts.map((post) => (
                  <TableRow key={post.id}>
                    <TableCell className="font-medium">{post.title}</TableCell>
                    <TableCell>分類 {post.categoryId}</TableCell>
                    <TableCell>
                      {new Date(post.createdAt).toLocaleDateString("zh-TW")}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{post.views || 0}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{post.uniqueVisitors || 0}</Badge>
                    </TableCell>
                    <TableCell>
                      {post.featured && (
                        <Badge variant="secondary">精選</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocation(`~/admin/posts/${post.id}`)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(post.id, post.title)}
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
              <p>尚無文章資料</p>
              <Button
                variant="link"
                onClick={() => setLocation("~/admin/posts/new")}
                className="mt-2"
              >
                立即新增第一篇文章
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
