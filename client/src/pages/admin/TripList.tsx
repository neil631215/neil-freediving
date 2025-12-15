import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function TripList() {
  const [, setLocation] = useLocation();
  const { data: trips, isLoading } = trpc.trips.listWithStats.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.admin.trips.delete.useMutation({
    onSuccess: () => {
      toast.success("潛旅已刪除");
      utils.trips.list.invalidate();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: number, title: string) => {
    if (confirm(`確定要刪除潛旅「${title}」嗎？`)) {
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
          <CardTitle>潛旅管理</CardTitle>
          <Button onClick={() => setLocation("~/admin/trips/new")}>
            <Plus className="w-4 h-4 mr-2" />
            新增潛旅
          </Button>
        </CardHeader>
        <CardContent>
          {trips && trips.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>潛旅名稱</TableHead>
                  <TableHead>目的地</TableHead>
                  <TableHead>價格</TableHead>
                  <TableHead>出發日期</TableHead>
                  <TableHead>瀏覽數</TableHead>
                  <TableHead>獨立訪客</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trips.map((trip) => (
                  <TableRow key={trip.id}>
                    <TableCell className="font-medium">{trip.title}</TableCell>
                    <TableCell>{trip.destination}</TableCell>
                    <TableCell>NT$ {trip.price.toLocaleString()}</TableCell>
                    <TableCell>
                      {new Date(trip.startDate).toLocaleDateString("zh-TW")}
                    </TableCell>
                    <TableCell>{(trip as any).views || 0}</TableCell>
                    <TableCell>{(trip as any).uniqueVisitors || 0}</TableCell>
                    <TableCell>
                      {trip.featured && (
                        <Badge variant="secondary">精選</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLocation(`~/admin/trips/${trip.id}`)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(trip.id, trip.title)}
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
              <p>尚無潛旅資料</p>
              <Button
                variant="link"
                onClick={() => setLocation("~/admin/trips/new")}
                className="mt-2"
              >
                立即新增第一個潛旅
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
