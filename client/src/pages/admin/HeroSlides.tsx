import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, GripVertical, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, useEffect } from "react";

interface HeroSlide {
  id: number;
  title: string;
  subtitle: string | null;
  image: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  order: number;
  active: boolean;
  views: number;
  clicks: number;
}

function SortableSlideItem({ slide, onToggleActive, onDelete }: {
  slide: HeroSlide;
  onToggleActive: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slide.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card ref={setNodeRef} style={style}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div
            className="flex items-center cursor-move touch-none"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-5 w-5 text-muted-foreground" />
          </div>
          
          {slide.image && (
            <div className="w-32 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold">{slide.title}</h3>
              <Badge variant={slide.active ? "default" : "secondary"} className={slide.active ? "bg-green-600 hover:bg-green-700" : "bg-gray-500 hover:bg-gray-600"}>
                {slide.active ? "✓ 已發布" : "✕ 未發布"}
              </Badge>
              <Badge variant="outline">排序: {slide.order}</Badge>
            </div>
            {slide.subtitle && (
              <p className="text-sm text-muted-foreground mb-2">{slide.subtitle}</p>
            )}
            {slide.buttonText && (
              <div className="text-sm">
                <span className="text-muted-foreground">按鈕: </span>
                <span className="font-medium">{slide.buttonText}</span>
                {slide.buttonLink && (
                  <span className="text-muted-foreground"> → {slide.buttonLink}</span>
                )}
              </div>
            )}
            <div className="flex items-center gap-4 mt-3 pt-3 border-t">
              <div className="text-sm">
                <span className="text-muted-foreground">曝光次數: </span>
                <span className="font-semibold text-blue-600">{slide.views.toLocaleString()}</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">點擊次數: </span>
                <span className="font-semibold text-green-600">{slide.clicks.toLocaleString()}</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">點擊率: </span>
                <span className="font-semibold text-purple-600">
                  {slide.views > 0 ? ((slide.clicks / slide.views) * 100).toFixed(2) : '0.00'}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={slide.active ? "outline" : "default"}
              size="sm"
              onClick={() => onToggleActive(slide.id)}
              className={slide.active ? "" : "bg-green-600 hover:bg-green-700"}
            >
              {slide.active ? "取消發布" : "發布"}
            </Button>
            <Link href={`~/admin/hero-slides/${slide.id}`}>
              <Button variant="outline" size="sm">
                <Pencil className="h-4 w-4" />
              </Button>
            </Link>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>確認刪除</AlertDialogTitle>
                  <AlertDialogDescription>
                    確定要刪除「{slide.title}」嗎？此操作無法復原。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(slide.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    刪除
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function HeroSlides() {
  const { data: slides, isLoading } = trpc.admin.heroSlides.list.useQuery();
  const [items, setItems] = useState<HeroSlide[]>([]);

  // Update local state when data changes
  useEffect(() => {
    if (slides) {
      setItems(slides);
    }
  }, [slides]);

  const deleteMutation = trpc.admin.heroSlides.delete.useMutation({
    onSuccess: () => {
      toast.success("輪播項目已刪除");
      trpc.useUtils().admin.heroSlides.list.invalidate();
    },
    onError: (error) => {
      toast.error(`刪除失敗: ${error.message}`);
    },
  });

  const toggleActiveMutation = trpc.admin.heroSlides.toggleActive.useMutation({
    onSuccess: (_, variables) => {
      // Query the updated slide to show correct message
      const slide = items.find(s => s.id === variables.id);
      const newStatus = slide ? !slide.active : true;
      toast.success(newStatus ? "輪播已發布" : "輪播已取消發布");
      trpc.useUtils().admin.heroSlides.list.invalidate();
    },
    onError: (error) => {
      toast.error(`狀態更新失敗: ${error.message}`);
    },
  });

  const updateOrderMutation = trpc.admin.heroSlides.updateOrder.useMutation({
    onSuccess: () => {
      toast.success("排序已更新");
      trpc.useUtils().admin.heroSlides.list.invalidate();
    },
    onError: (error) => {
      toast.error(`排序更新失敗: ${error.message}`);
      // Revert to original order on error
      if (slides) {
        setItems(slides);
      }
    },
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setItems((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        const newItems = arrayMove(items, oldIndex, newIndex);

        // Update order values based on new positions
        const updates = newItems.map((item, index) => ({
          id: item.id,
          order: index + 1,
        }));

        // Call API to update order
        updateOrderMutation.mutate({ updates });

        return newItems;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">首頁輪播管理</h1>
          <p className="text-muted-foreground mt-1">
            管理首頁 Hero 區塊的輪播內容 - 拖曳調整順序
          </p>
        </div>
        <Link href="~/admin/hero-slides/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            新增輪播
          </Button>
        </Link>
      </div>

      {items && items.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={items.map((item) => item.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="grid gap-4">
              {items.map((slide) => (
                <SortableSlideItem
                  key={slide.id}
                  slide={slide}
                  onToggleActive={(id) => toggleActiveMutation.mutate({ id })}
                  onDelete={(id) => deleteMutation.mutate({ id })}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground mb-4">尚未建立任何輪播項目</p>
            <Link href="~/admin/hero-slides/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                新增第一個輪播
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
