import { Link } from "wouter";
import { ChevronRight, Home } from "lucide-react";
import { useEffect } from "react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * 麵包屑導覽元件
 * 支援 Schema.org BreadcrumbList 結構化資料
 */
export function Breadcrumb({ items, className = "" }: BreadcrumbProps) {
  // 注入 Schema.org 結構化資料
  useEffect(() => {
    const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "首頁",
          item: baseUrl + "/",
        },
        ...items.map((item, index) => ({
          "@type": "ListItem",
          position: index + 2,
          name: item.label,
          ...(item.href ? { item: baseUrl + item.href } : {}),
        })),
      ],
    };

    // 移除舊的麵包屑 Schema
    const oldSchema = document.querySelector('script[data-breadcrumb="true"]');
    if (oldSchema) {
      oldSchema.remove();
    }

    // 插入新的麵包屑 Schema
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-breadcrumb", "true");
    script.textContent = JSON.stringify(breadcrumbSchema);
    document.head.appendChild(script);

    return () => {
      const schema = document.querySelector('script[data-breadcrumb="true"]');
      if (schema) {
        schema.remove();
      }
    };
  }, [items]);

  return (
    <nav
      aria-label="麵包屑導覽"
      className={`flex items-center text-sm text-muted-foreground ${className}`}
    >
      <ol className="flex items-center space-x-1 flex-wrap">
        {/* 首頁 */}
        <li className="flex items-center">
          <Link
            href="/"
            className="flex items-center hover:text-primary transition-colors"
          >
            <Home className="h-4 w-4" />
            <span className="sr-only">首頁</span>
          </Link>
        </li>

        {/* 其他層級 */}
        {items.map((item, index) => (
          <li key={index} className="flex items-center">
            <ChevronRight className="h-4 w-4 mx-1 text-muted-foreground/50" />
            {item.href && index < items.length - 1 ? (
              <Link
                href={item.href}
                className="hover:text-primary transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground font-medium" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default Breadcrumb;
