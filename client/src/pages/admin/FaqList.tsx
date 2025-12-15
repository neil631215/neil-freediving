import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function FaqList() {
  const [, setLocation] = useLocation();
  const { data: faqs, isLoading } = trpc.faqs.list.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.admin.faqs.delete.useMutation({
    onSuccess: () => {
      toast.success("FAQ 已刪除");
      utils.faqs.list.invalidate();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: number, question: string) => {
    if (confirm(`確定要刪除問題「${question}」嗎？`)) {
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
          <CardTitle>FAQ 管理</CardTitle>
          <Button onClick={() => setLocation("~/admin/faqs/new")}>
            <Plus className="w-4 h-4 mr-2" />
            新增 FAQ
          </Button>
        </CardHeader>
        <CardContent>
          {faqs && faqs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>問題</TableHead>
                  <TableHead>分類</TableHead>
                  <TableHead>排序</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {faqs.map((faq) => (
                  <TableRow key={faq.id}>
                    <TableCell className="font-medium max-w-md truncate">
                      {faq.question}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{faq.category}</Badge>
                    </TableCell>
                    <TableCell>{faq.order}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocation(`~/admin/faqs/${faq.id}`)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(faq.id, faq.question)}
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
              <p>尚無 FAQ 資料</p>
              <Button
                variant="link"
                onClick={() => setLocation("~/admin/faqs/new")}
                className="mt-2"
              >
                立即新增第一個 FAQ
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
