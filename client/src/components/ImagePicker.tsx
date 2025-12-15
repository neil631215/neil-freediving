import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Upload, Image as ImageIcon, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ImagePickerProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  description?: string;
}

export function ImagePicker({ value, onChange, label, description }: ImagePickerProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data: mediaList, isLoading } = trpc.admin.media.list.useQuery();
  const uploadImageMutation = trpc.admin.uploadResponsiveImage.useMutation({
    onSuccess: (data: any) => {
      // 使用預設 URL
      onChange(data.defaultUrl);
      setOpen(false);
      toast.success("圖片上傳成功");
    },
    onError: (error: any) => {
      toast.error(`上傳失敗: ${error.message}`);
    },
  });

  const filteredMedia = mediaList?.filter((media) =>
    media.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 檢查檔案大小（最大 5MB）
    if (file.size > 5 * 1024 * 1024) {
      toast.error("檔案大小不能超過 5MB");
      return;
    }

    // 檢查檔案類型
    if (!file.type.startsWith("image/")) {
      toast.error("只能上傳圖片檔案");
      return;
    }

    // 檢查圖片尺寸
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      
      const width = img.width;
      const height = img.height;
      const aspectRatio = width / height;
      const recommendedAspectRatio = 16 / 9;
      
      // 檢查是否符合建議尺寸（1920x1080 或相同比例）
      if (Math.abs(aspectRatio - recommendedAspectRatio) > 0.1) {
        toast.warning(
          `圖片比例為 ${width}x${height}，建議使用 16:9 比例（如 1920x1080）以獲得最佳顯示效果`,
          { duration: 5000 }
        );
      }
      
      // 檢查解析度是否過低
      if (width < 1280 || height < 720) {
        toast.warning(
          `圖片解析度較低（${width}x${height}），建議使用至少 1920x1080 以確保清晰度`,
          { duration: 5000 }
        );
      }
      
      // 繼續上傳
      setUploading(true);
      try {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          uploadImageMutation.mutate({
            filename: file.name,
            data: base64,
          });
        };
        reader.readAsDataURL(file);
      } catch (error) {
        toast.error("讀取檔案失敗");
      } finally {
        setUploading(false);
      }
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      toast.error("無法讀取圖片，請確認檔案格式正確");
    };
    
    img.src = objectUrl;
  };

  const handleSelectImage = (url: string) => {
    onChange(url);
    setOpen(false);
    toast.success("圖片已選擇");
  };

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      
      <div className="flex gap-2 items-start">
        {value && (
          <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
            <img src={value} alt="預覽" className="w-full h-full object-cover" />
          </div>
        )}
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" type="button">
              <ImageIcon className="w-4 h-4 mr-2" />
              {value ? "更換圖片" : "選擇圖片"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>選擇或上傳圖片</DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="library" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="library">從圖片庫選擇</TabsTrigger>
                <TabsTrigger value="upload">上傳新圖片</TabsTrigger>
              </TabsList>
              
              <TabsContent value="library" className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="搜尋圖片名稱..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                  </div>
                ) : filteredMedia && filteredMedia.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredMedia.map((media) => (
                      <button
                        key={media.id}
                        type="button"
                        onClick={() => handleSelectImage(media.url)}
                        className="group relative aspect-square border rounded-lg overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                      >
                        <img
                          src={media.url}
                          alt={media.fileName}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <p className="text-white text-sm text-center px-2 truncate">
                            {media.fileName}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>沒有找到圖片</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="upload" className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-12 text-center">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <Label htmlFor="file-upload" className="cursor-pointer">
                    <span className="text-primary hover:underline">點擊選擇檔案</span>
                    <span className="text-muted-foreground"> 或拖曳檔案到這裡</span>
                  </Label>
                  <Input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                  <div className="text-sm text-muted-foreground mt-4 space-y-1">
                    <p className="font-medium">檔案規格：</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>格式：JPG, PNG, WebP</li>
                      <li>大小：最大 5MB</li>
                      <li>建議尺寸：1920x1080 (16:9 比例)</li>
                      <li>最低解析度：1280x720</li>
                    </ul>
                  </div>
                  {uploading && (
                    <div className="flex items-center justify-center gap-2 mt-4">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">上傳中...</span>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
