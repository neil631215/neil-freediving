/**
 * SEO utilities for managing meta tags, Open Graph, and Twitter Cards
 */

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: "website" | "article" | "profile";
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

/**
 * Update document meta tags for SEO
 */
export function updateSEO(config: SEOConfig) {
  const {
    title,
    description,
    keywords,
    image = "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&h=630&fit=crop",
    url = window.location.href,
    type = "website",
    author,
    publishedTime,
    modifiedTime,
  } = config;

  // Update document title
  document.title = title;

  // Update or create meta tags
  updateMetaTag("description", description);
  if (keywords) {
    updateMetaTag("keywords", keywords);
  }

  // Open Graph tags
  updateMetaTag("og:title", title, "property");
  updateMetaTag("og:description", description, "property");
  updateMetaTag("og:image", image, "property");
  updateMetaTag("og:url", url, "property");
  updateMetaTag("og:type", type, "property");
  updateMetaTag("og:site_name", "Neil Freediving", "property");
  updateMetaTag("og:locale", "zh_TW", "property");

  // Twitter Card tags
  updateMetaTag("twitter:card", "summary_large_image");
  updateMetaTag("twitter:title", title);
  updateMetaTag("twitter:description", description);
  updateMetaTag("twitter:image", image);

  // Article-specific tags
  if (type === "article") {
    if (author) {
      updateMetaTag("article:author", author, "property");
    }
    if (publishedTime) {
      updateMetaTag("article:published_time", publishedTime, "property");
    }
    if (modifiedTime) {
      updateMetaTag("article:modified_time", modifiedTime, "property");
    }
  }

  // Canonical URL
  updateCanonicalURL(url);
}

/**
 * Update or create a meta tag
 */
function updateMetaTag(name: string, content: string, attribute: "name" | "property" = "name") {
  let element = document.querySelector(`meta[${attribute}="${name}"]`);
  
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  
  element.setAttribute("content", content);
}

/**
 * Update canonical URL
 */
function updateCanonicalURL(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
  
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  
  link.href = url;
}

/**
 * Generate structured data (JSON-LD)
 */
export function generateStructuredData(data: any) {
  // Remove existing structured data
  const existing = document.querySelector('script[type="application/ld+json"]');
  if (existing) {
    existing.remove();
  }

  // Create new structured data script
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.text = JSON.stringify(data);
  document.head.appendChild(script);
}

/**
 * Organization structured data
 */
export function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Neil Freediving",
    description: "台灣專業自由潛水與水肺潛水教學品牌",
    url: window.location.origin,
    logo: `${window.location.origin}/logo.png`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Service",
      availableLanguage: ["zh-TW", "en"],
    },
    sameAs: [
      // Add social media URLs here
      // "https://www.facebook.com/neilfreediving",
      // "https://www.instagram.com/neilfreediving",
    ],
  };
}

/**
 * LocalBusiness structured data
 */
export function getLocalBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Neil Freediving",
    description: "提供 AIDA、PADI 國際認證的自由潛水與水肺潛水課程",
    image: `${window.location.origin}/logo.png`,
    address: {
      "@type": "PostalAddress",
      addressCountry: "TW",
      addressLocality: "台灣",
    },
    priceRange: "$$",
  };
}

/**
 * Course structured data
 */
export function getCourseSchema(course: {
  name: string;
  description: string;
  provider: string;
  price: number;
  currency?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.description,
    provider: {
      "@type": "Organization",
      name: course.provider || "Neil Freediving",
    },
    offers: {
      "@type": "Offer",
      price: course.price,
      priceCurrency: course.currency || "TWD",
    },
  };
}

/**
 * Article structured data
 */
export function getArticleSchema(article: {
  title: string;
  description: string;
  image: string;
  author: string;
  publishedTime: string;
  modifiedTime?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: article.image,
    author: {
      "@type": "Person",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: "Neil Freediving",
      logo: {
        "@type": "ImageObject",
        url: `${window.location.origin}/logo.png`,
      },
    },
    datePublished: article.publishedTime,
    dateModified: article.modifiedTime || article.publishedTime,
  };
}

/**
 * FAQPage structured data
 */
export function getFAQPageSchema(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * BreadcrumbList structured data
 */
export function getBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
