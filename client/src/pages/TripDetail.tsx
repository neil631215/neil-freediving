import { useRoute, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Home, Bus, ArrowLeft, Loader2 } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumb } from "@/components/Breadcrumb";
import ResponsiveImage from "@/components/ResponsiveImage";
import { StaggerContainer, StaggerItem } from "@/components/ScrollAnimation";
import { MapView } from "@/components/Map";
import { useRef } from "react";

export default function TripDetail() {
  const [, params] = useRoute("/trips/:slug");
  const slug = params?.slug || "";
  const mapRef = useRef<google.maps.Map | null>(null);

  const { data: trip, isLoading } = trpc.trips.getBySlug.useQuery({ slug });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">潛旅行程不存在</h1>
        <Link href="/trips">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回潛旅列表
          </Button>
        </Link>
      </div>
    );
  }

  const highlights = trip.highlights ? JSON.parse(trip.highlights) : [];
  const gallery = trip.gallery ? JSON.parse(trip.gallery) : [];

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // SEO 資訊
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const seoTitle = `${trip.title} | Neil Freediving 自由潛水潛旅`;
  const seoDescription = `探索 ${trip.destination} 的海底世界。${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}。NT$ ${trip.price.toLocaleString()}。${trip.itinerary?.substring(0, 100) || ''}`;
  const seoKeywords = `自由潛水, 潛旅, ${trip.destination}, 海外潛水, 潛水旅遊, AIDA, 潛水訓練`;

  // Schema.org JSON-LD
  const schema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "name": trip.title,
    "description": trip.itinerary || seoDescription,
    "image": trip.coverImage || '',
    "touristType": "自由潛水愛好者",
    "itinerary": {
      "@type": "ItemList",
      "itemListElement": highlights.map((highlight: string, index: number) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": highlight
      }))
    },
    "startDate": trip.startDate,
    "endDate": trip.endDate,
    "offers": {
      "@type": "Offer",
      "price": trip.price,
      "priceCurrency": "TWD",
      "availability": "https://schema.org/InStock",
      "validFrom": new Date().toISOString()
    },
    "provider": {
      "@type": "Organization",
      "name": "Neil Freediving",
      "url": "https://neilfreediving.com"
    },
    "location": {
      "@type": "Place",
      "name": trip.destination
    }
  };

  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[
          { label: "潛旅行程", href: "/trips" },
          { label: trip.title }
        ]} />
      </div>

      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={seoKeywords}
        image={trip.coverImage || ''}
        url={currentUrl}
        type="website"
        schema={schema}
      />
      {/* Hero */}
      <section className="relative h-[400px] bg-muted">
        {trip.coverImage && (
          <ResponsiveImage
            src={trip.coverImage}
            alt={trip.title}
            className="object-cover"
            containerClassName="absolute inset-0"
            sizes="100vw"
            fadeIn={true}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="container">
            <Link href="/trips">
              <Button variant="ghost" size="sm" className="mb-4 text-white hover:bg-white/20">
                <ArrowLeft className="mr-2 h-4 w-4" />
                返回潛旅列表
              </Button>
            </Link>
            <div className="flex items-center space-x-2 mb-2">
              <Badge variant="secondary" className="bg-white/10 text-white border-white">
                <MapPin className="mr-1 h-3 w-3" />
                {trip.destination}
              </Badge>
              <Badge variant="outline" className="bg-white/10 text-white border-white">
                <Calendar className="mr-1 h-3 w-3" />
                {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
              </Badge>
            </div>
            <h1 className="text-4xl font-bold text-white">{trip.title}</h1>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Highlights */}
              {highlights.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>行程亮點</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {highlights.map((highlight: string, index: number) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="text-primary font-bold">•</span>
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Itinerary */}
              <Card>
                <CardHeader>
                  <CardTitle>行程表</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap">{trip.itinerary}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Accommodation */}
              {trip.accommodation && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Home className="h-5 w-5" />
                      <span>住宿資訊</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap">{trip.accommodation}</p>
                  </CardContent>
                </Card>
              )}

              {/* Transportation */}
              {trip.transportation && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Bus className="h-5 w-5" />
                      <span>交通資訊</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap">{trip.transportation}</p>
                  </CardContent>
                </Card>
              )}

              {/* Google Maps */}
              {(trip.latitude && trip.longitude) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <MapPin className="h-5 w-5" />
                      <span>潛點位置</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px] rounded-lg overflow-hidden">
                      <MapView
                        initialCenter={{
                          lat: parseFloat(trip.latitude),
                          lng: parseFloat(trip.longitude),
                        }}
                        initialZoom={13}
                        onMapReady={(map) => {
                          mapRef.current = map;
                          // 新增標記
                          new google.maps.marker.AdvancedMarkerElement({
                            map,
                            position: {
                              lat: parseFloat(trip.latitude!),
                              lng: parseFloat(trip.longitude!),
                            },
                            title: trip.destination,
                          });
                        }}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      點擊地圖可以查看路線規劃與附近設施
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Gallery */}
              {gallery.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>行程照片</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {gallery.map((image: string, index: number) => (
                        <StaggerItem key={index}>
                          <ResponsiveImage
                            src={image}
                            alt={`行程照片 ${index + 1}`}
                            aspectRatio="1/1"
                            className="object-cover hover:scale-105 transition-transform duration-300"
                            containerClassName="rounded-lg overflow-hidden"
                            sizes="(max-width: 640px) 50vw, 33vw"
                          />
                        </StaggerItem>
                      ))}
                    </StaggerContainer>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Price & CTA */}
              <Card>
                <CardHeader>
                  <CardTitle>行程費用</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary mb-4">
                    NT$ {trip.price.toLocaleString()}
                  </div>
                  <Link href={`/contact?trip=${trip.slug}`}>
                    <Button className="w-full" size="lg">
                      立即預約
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Trip Info */}
              <Card>
                <CardHeader>
                  <CardTitle>行程資訊</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-1">
                      <MapPin className="h-4 w-4" />
                      <span>目的地</span>
                    </div>
                    <p className="font-medium">{trip.destination}</p>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4" />
                      <span>出發日期</span>
                    </div>
                    <p className="font-medium">{formatDate(trip.startDate)}</p>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4" />
                      <span>返回日期</span>
                    </div>
                    <p className="font-medium">{formatDate(trip.endDate)}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
