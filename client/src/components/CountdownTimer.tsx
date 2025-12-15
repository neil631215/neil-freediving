import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CountdownTimerProps {
  deadline: Date;
  earlyBirdPrice: number;
  regularPrice: number;
  onExpired?: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

export default function CountdownTimer({
  deadline,
  earlyBirdPrice,
  regularPrice,
  onExpired,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft());

  function calculateTimeLeft(): TimeLeft {
    const now = new Date().getTime();
    const target = new Date(deadline).getTime();
    const difference = target - now;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      total: difference,
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);

      if (newTimeLeft.total <= 0) {
        clearInterval(timer);
        onExpired?.();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline, onExpired]);

  const discount = regularPrice - earlyBirdPrice;
  const discountPercent = Math.round((discount / regularPrice) * 100);

  if (timeLeft.total <= 0) {
    return null;
  }

  const isUrgent = timeLeft.days === 0 && timeLeft.hours < 24;

  return (
    <Card className={`border-2 ${isUrgent ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20" : "border-primary bg-primary/5"}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className={`w-5 h-5 ${isUrgent ? "text-orange-500" : "text-primary"}`} />
            <h3 className="text-lg font-bold">早鳥優惠倒數</h3>
          </div>
          <Badge variant={isUrgent ? "destructive" : "default"} className="text-sm">
            省 NT$ {discount.toLocaleString()} ({discountPercent}% OFF)
          </Badge>
        </div>

        {isUrgent && (
          <div className="flex items-center gap-2 mb-4 text-orange-600 dark:text-orange-400">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm font-medium">優惠即將結束！</span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-3">
          <TimeUnit value={timeLeft.days} label="天" isUrgent={isUrgent} />
          <TimeUnit value={timeLeft.hours} label="時" isUrgent={isUrgent} />
          <TimeUnit value={timeLeft.minutes} label="分" isUrgent={isUrgent} />
          <TimeUnit value={timeLeft.seconds} label="秒" isUrgent={isUrgent} />
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">早鳥價</span>
            <span className="text-2xl font-bold text-primary">
              NT$ {earlyBirdPrice.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-muted-foreground">原價</span>
            <span className="line-through text-muted-foreground">
              NT$ {regularPrice.toLocaleString()}
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground mt-3 text-center">
          優惠截止：{new Date(deadline).toLocaleString("zh-TW", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </CardContent>
    </Card>
  );
}

interface TimeUnitProps {
  value: number;
  label: string;
  isUrgent: boolean;
}

function TimeUnit({ value, label, isUrgent }: TimeUnitProps) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`
          w-full aspect-square rounded-lg flex items-center justify-center
          ${isUrgent 
            ? "bg-orange-500 text-white" 
            : "bg-primary text-primary-foreground"
          }
          shadow-md
        `}
      >
        <span className="text-2xl font-bold tabular-nums">
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span className="text-xs text-muted-foreground mt-2 font-medium">{label}</span>
    </div>
  );
}
