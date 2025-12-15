import { useEffect } from "react";

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  schema?: object;
}

export function SEOHead({
  title,
  description,
  keywords,
  image,
  url,
  type = "website",
  publishedTime,
  modifiedTime,
  author,
  schema,
}: SEOHeadProps) {
  useEffect(() => {
    // 設定頁面標題
    document.title = title;

    // 移除舊的 meta tags
    const oldMetas = document.querySelectorAll('meta[data-seo="true"]');
    oldMetas.forEach((meta) => meta.remove());

    // 移除舊的 JSON-LD
    const oldSchemas = document.querySelectorAll('script[type="application/ld+json"][data-seo="true"]');
    oldSchemas.forEach((script) => script.remove());

    // 建立新的 meta tags
    const metaTags: Array<{ name?: string; property?: string; content: string }> = [
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ];

    if (keywords) {
      metaTags.push({ name: "keywords", content: keywords });
    }

    if (image) {
      metaTags.push(
        { property: "og:image", content: image },
        { property: "og:image:alt", content: title },
        { name: "twitter:image", content: image }
      );
    }

    if (url) {
      metaTags.push(
        { property: "og:url", content: url },
        { name: "twitter:url", content: url }
      );

      // 建立 canonical link
      let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonicalLink) {
        canonicalLink = document.createElement("link");
        canonicalLink.rel = "canonical";
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = url;
    }

    if (publishedTime) {
      metaTags.push({ property: "article:published_time", content: publishedTime });
    }

    if (modifiedTime) {
      metaTags.push({ property: "article:modified_time", content: modifiedTime });
    }

    if (author) {
      metaTags.push({ property: "article:author", content: author });
    }

    // 插入新的 meta tags
    metaTags.forEach(({ name, property, content }) => {
      const meta = document.createElement("meta");
      if (name) meta.setAttribute("name", name);
      if (property) meta.setAttribute("property", property);
      meta.setAttribute("content", content);
      meta.setAttribute("data-seo", "true");
      document.head.appendChild(meta);
    });

    // 插入 JSON-LD schema
    if (schema) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo", "true");
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }

    // Cleanup function
    return () => {
      const metas = document.querySelectorAll('meta[data-seo="true"]');
      metas.forEach((meta) => meta.remove());
      const schemas = document.querySelectorAll('script[type="application/ld+json"][data-seo="true"]');
      schemas.forEach((script) => script.remove());
    };
  }, [title, description, keywords, image, url, type, publishedTime, modifiedTime, author, schema]);

  return null;
}
