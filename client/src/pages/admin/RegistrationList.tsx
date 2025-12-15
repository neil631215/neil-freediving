import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trash2, Download, Search } from "lucide-react";
import { toast } from "sonner";

export default function RegistrationList() {

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const { data: registrations, isLoading, refetch } = trpc.admin.registrations.list.useQuery({});
  const deleteMutation = trpc.admin.registrations.delete.useMutation({
    onSuccess: () => {
      toast.success("報名記錄已刪除");
      refetch();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("確定要刪除這筆報名記錄嗎？")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleExport = () => {
    if (!filteredRegistrations || filteredRegistrations.length === 0) {
      toast.error("無資料可匯出");
      return;
    }

    // 建立 CSV 內容
    const headers = ["報名日期", "類型", "姓名", "Email", "電話", "LINE ID", "潛水經驗", "訊息"];
    const rows = filteredRegistrations.map((reg) => [
      new Date(reg.createdAt).toLocaleString("zh-TW"),
      reg.type === "course" ? "課程" : reg.type === "trip" ? "潛旅" : "諮詢",
      reg.name,
      reg.email,
      reg.phone || "",
      reg.lineId || "",
      reg.experience || "",
      reg.message || "",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\\n");

    // 下載 CSV
    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `registrations_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();

    toast.success("匯出成功");
  };

  // 篩選與搜尋
  const filteredRegistrations = registrations?.filter((reg) => {
    const matchesType = typeFilter === "all" || reg.type === typeFilter;
    const matchesSearch =
      !searchTerm ||
      reg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reg.phone && reg.phone.includes(searchTerm));
    return matchesType && matchesSearch;
  });

  const getTypeBadge = (type: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      course: "default",
      trip: "secondary",
      inquiry: "outline",
    };
    const labels: Record<string, string> = {
      course: "課程",
      trip: "潛旅",
      inquiry: "諮詢",
    };
    return <Badge variant={variants[type] || "outline"}>{labels[type] || type}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">載入中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">報名管理</h1>
        <Button onClick={handleExport} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          匯出 CSV
        </Button>
      </div>

      {/* 篩選與搜尋 */}
      <Card>
        <CardHeader>
          <CardTitle>篩選與搜尋</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜尋姓名、Email 或電話..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="選擇類型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部類型</SelectItem>
              <SelectItem value="course">課程報名</SelectItem>
              <SelectItem value="trip">潛旅報名</SelectItem>
              <SelectItem value="inquiry">一般諮詢</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 報名列表 */}
      <Card>
        <CardContent className="p-0">
          {!filteredRegistrations || filteredRegistrations.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">尚無報名資料</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>報名日期</TableHead>
                  <TableHead>類型</TableHead>
                  <TableHead>姓名</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>電話</TableHead>
                  <TableHead>LINE ID</TableHead>
                  <TableHead>潛水經驗</TableHead>
                  <TableHead>訊息</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRegistrations.map((registration) => (
                  <TableRow key={registration.id}>
                    <TableCell className="whitespace-nowrap">
                      {new Date(registration.createdAt).toLocaleString("zh-TW")}
                    </TableCell>
                    <TableCell>{getTypeBadge(registration.type)}</TableCell>
                    <TableCell className="font-medium">{registration.name}</TableCell>
                    <TableCell>{registration.email}</TableCell>
                    <TableCell>{registration.phone || "-"}</TableCell>
                    <TableCell>{registration.lineId || "-"}</TableCell>
                    <TableCell className="max-w-xs truncate">{registration.experience || "-"}</TableCell>
                    <TableCell className="max-w-xs truncate">{registration.message || "-"}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(registration.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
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
