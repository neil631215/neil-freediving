import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';

/**
 * 追蹤頁面瀏覽的 Hook
 * 在每次路由變化時自動記錄頁面瀏覽
 */
export function usePageTracking() {
  const [location] = useLocation();
  const trackView = trpc.analytics.trackView.useMutation();

  useEffect(() => {
    // 記錄頁面瀏覽
    trackView.mutate({
      path: location,
      referrer: document.referrer,
    });
  }, [location]);
}
