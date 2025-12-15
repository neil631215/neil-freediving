import { trpc } from "@/lib/trpc";
import TripCard from "@/components/TripCard";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { updateSEO, generateStructuredData } from "@/lib/seo";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function Trips() {
  const { data: trips, isLoading } = trpc.trips.list.useQuery();

  // SEO optimization
  useEffect(() => {
    updateSEO({
      title: "潛水旅遊行程 | 綠島、小琉球、蘭嶼潛旅 - Neil Freediving",
      description: "專業潛水旅遊規劃，前往綠島、小琉球、蘭嶼、菲律賓、帛琉等熱門潛點。專業 AIDA/PADI 教練帶領，小團體出團，安全有保障。提供完整裝備、住宿安排、水下攝影服務，讓您輕鬆享受潛水之旅。",
      keywords: "潛水旅遊, 綠島潛水, 小琉球潛水, 蘭嶼潛水, 潛旅行程, 台灣潛點",
      image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/turtle.webp",
      type: "website",
    });

    // Add trip list structured data
    if (trips && trips.length > 0) {
      const tripSchemas = trips.slice(0, 3).map((trip) => ({
        "@context": "https://schema.org",
        "@type": "TouristTrip",
        name: trip.title,
        description: trip.title,
        provider: {
          "@type": "Organization",
          name: "Neil Freediving",
        },
        offers: {
          "@type": "Offer",
          price: trip.price,
          priceCurrency: "TWD",
        },
      }));

      generateStructuredData({
        "@context": "https://schema.org",
        "@graph": tripSchemas,
      });
    }
  }, [trips]);

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "潛旅行程" }]} />
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-secondary to-primary py-20 mt-4">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            潛旅行程
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            跟著我們一起探索台灣美麗的潛點，綠島、小琉球、蘭嶼等你來
          </p>
        </div>
      </section>

      {/* Trips Grid */}
      <section className="py-12">
        <div className="container">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : trips && trips.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">目前沒有潛旅行程</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
