import { useState } from 'react';
import { Upload, Loader2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface ResponsiveImageUploadProps {
  onUploadComplete: (url: string, urls: Record<string, string>) => void;
  currentUrl?: string;
  label?: string;
}

export function ResponsiveImageUpload({
  onUploadComplete,
  currentUrl,
  label = '上傳圖片',
}: ResponsiveImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | undefined>(currentUrl);

  const uploadMutation = trpc.admin.uploadResponsiveImage.useMutation({
    onSuccess: (data) => {
      setUploading(false);
      setPreview(data.url);
      onUploadComplete(data.url, { default: data.url });
      toast.success('圖片上傳成功');
    },
    onError: (error) => {
      setUploading(false);
      toast.error('圖片上傳失敗', {
        description: error.message,
      });
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 驗證檔案類型
    if (!file.type.startsWith('image/')) {
      toast.error('請選擇圖片檔案');
      return;
    }

    // 驗證檔案大小（最大 10MB）
    if (file.size > 10 * 1024 * 1024) {
      toast.error('圖片檔案過大', {
        description: '請選擇小於 10MB 的圖片',
      });
      return;
    }

    setUploading(true);

    try {
      // 讀取檔案為 base64
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = event.target?.result as string;
        
        // 設定預覽
        setPreview(base64Data);

        // 上傳到伺服器
        await uploadMutation.mutateAsync({
          filename: file.name,
          data: base64Data,
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      setUploading(false);
      console.error('Error uploading image:', error);
    }
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium">{label}</label>
      
      {/* 預覽區域 */}
      {preview && (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border bg-muted">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-full object-cover"
          />
          {uploading && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">處理中...</p>
                <p className="text-xs text-muted-foreground">正在生成多尺寸版本</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 上傳按鈕 */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => document.getElementById('responsive-image-input')?.click()}
          className="flex-1"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              處理中...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              {preview ? '更換圖片' : '選擇圖片'}
            </>
          )}
        </Button>
        
        <input
          id="responsive-image-input"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* 提示訊息 */}
      <div className="text-xs text-muted-foreground space-y-1">
        <div className="flex items-center gap-2">
          <Check className="w-3 h-3 text-green-600" />
          <span>自動生成 5 種響應式尺寸（320w/640w/768w/1024w/1280w）</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="w-3 h-3 text-green-600" />
          <span>自動轉換為 WebP 格式，節省 90% 頻寬</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="w-3 h-3 text-green-600" />
          <span>自動上傳到 S3 CDN，全球加速</span>
        </div>
        <div className="flex items-center gap-2 text-orange-600">
          <X className="w-3 h-3" />
          <span>檔案大小限制：10MB</span>
        </div>
      </div>
    </div>
  );
}
