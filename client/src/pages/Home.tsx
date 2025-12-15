import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import CourseCard from "@/components/CourseCard";
import TripCard from "@/components/TripCard";
import PostCard from "@/components/PostCard";
import ResponsiveImage from "@/components/ResponsiveImage";
import { Shield, Users, Camera, ArrowRight, Waves, Award, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { updateSEO, generateStructuredData, getOrganizationSchema, getLocalBusinessSchema } from "@/lib/seo";
import { FadeInUp, FadeInLeft, FadeInRight, ScaleIn, StaggerContainer, StaggerItem, SectionTitle } from "@/components/ScrollAnimation";
import { motion } from "framer-motion";

// Hero carousel images - fallback if no slides in database
const fallbackHeroImages = [
  {
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1920&q=80",
    alt: "自由潛水員在深藍海洋中",
    title: "探索海洋的兩種方式",
    subtitle: "自由潛水與水肺潛水的專業教學，小班制、安全優先、溫馨陪伴、從零開始，帶您安心潛入湩藍世界。",
    buttonText: "探索課程",
    buttonLink: "/courses",
  },
];

export default function Home() {
  const { data: heroSlides, isLoading: slidesLoading } = trpc.heroSlides.list.useQuery();
  const { data: featuredCourses, isLoading: coursesLoading } = trpc.courses.featured.useQuery();
  const { data: featuredTrips, isLoading: tripsLoading } = trpc.trips.featured.useQuery();
  const { data: featuredPosts, isLoading: postsLoading } = trpc.post.featured.useQuery();
  const { data: featuredStories, isLoading: storiesLoading } = trpc.stories.featured.useQuery();
  
  const recordView = trpc.heroSlides.recordView.useMutation();
  const recordClick = trpc.heroSlides.recordClick.useMutation();

  // Use database slides or fallback to default images
  const activeSlides = heroSlides && heroSlides.length > 0 ? heroSlides : fallbackHeroImages;

  // Carousel setup
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 30 },
    [Autoplay({ delay: 5000, stopOnInteraction: false })]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      const index = emblaApi.selectedScrollSnap();
      setSelectedIndex(index);
      
      // Record view when slide changes
      const currentSlide = activeSlides[index];
      if (currentSlide && 'id' in currentSlide) {
        recordView.mutate({ id: currentSlide.id });
      }
    };

    emblaApi.on("select", onSelect);
    onSelect();

    return () => {
      emblaApi.off("select", onSelect);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emblaApi, activeSlides]);

  // SEO optimization
  useEffect(() => {
    updateSEO({
      title: "Neil Freediving | 台灣專業自由潛水與水肺潛水教學品牌",
      description: "提供 AIDA、PADI 國際認證的自由潛水與水肺潛水課程，小班制教學、安全優先、專業攝影。從 AIDA1 入門到 AIDA3 進階，提供完整訓練課程。並提供綠島、小琉球、蘭嶼等地的潛旅服務，帶您安心探索蔚藍海洋世界。",
      keywords: "自由潛水課程, 水肺潛水教學, AIDA證照, PADI證照, 潛水訓練, 台灣潛水",
      image: "https://d2xsxph8kpxj0f.cloudfront.net/310519663230367855/i38kSGiY65zRzbPuiw7A2w/seo/freediver.webp",
      type: "website",
    });

    // Add organization structured data
    const organizationSchema = getOrganizationSchema();
    const localBusinessSchema = getLocalBusinessSchema();
    
    generateStructuredData({
      "@context": "https://schema.org",
      "@graph": [organizationSchema, localBusinessSchema],
    });
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section with Carousel */}
      <section className="relative bg-gradient-to-br from-primary via-primary/90 to-secondary min-h-[600px] overflow-hidden">
        {/* Carousel */}
        <div className="absolute inset-0" ref={emblaRef}>
          <div className="flex h-full">
            {activeSlides.map((image: any, index: number) => (
              <div key={index} className="flex-[0_0_100%] min-w-0 relative">
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-20"
                  style={{ backgroundImage: `url(${image.image})` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Content with animation */}
        <div className="container relative z-10 py-20 min-h-[600px] flex items-center">
          <motion.div 
            className="max-w-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Badge variant="secondary" className="mb-4">專業潛水教學品牌</Badge>
            </motion.div>
            <motion.h1 
              className="text-4xl md:text-6xl font-bold text-white mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {activeSlides[selectedIndex]?.title || "探索海洋的兩種方式"}
            </motion.h1>
            <motion.p 
              className="text-xl text-white/90 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              {activeSlides[selectedIndex]?.subtitle || "自由潛水與水肺潛水的專業教學，小班制、安全優先、溫暖陪伴。從零開始，帶您安心潛入蔚藍世界。"}
            </motion.p>
            <motion.div 
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Link 
                href={activeSlides[selectedIndex]?.buttonLink || "/courses"}
                onClick={() => {
                  const currentSlide = activeSlides[selectedIndex];
                  if (currentSlide && 'id' in currentSlide) {
                    recordClick.mutate({ id: currentSlide.id });
                  }
                }}
              >
                <div className="inline-flex items-center justify-center rounded-md text-sm font-medium h-11 px-8 bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-colors">
                  {activeSlides[selectedIndex]?.buttonText || "探索課程"}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </div>
              </Link>
              <Link href="/contact">
                <div className="inline-flex items-center justify-center rounded-md text-sm font-medium h-11 px-8 bg-white/10 text-white border border-white hover:bg-white/20 transition-colors">
                  預約諮詢
                </div>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={scrollPrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          aria-label="上一張"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={scrollNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          aria-label="下一張"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Dots Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {activeSlides.map((_: any, index: number) => (
            <button
              key={index}
              onClick={() => scrollTo(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === selectedIndex
                  ? "bg-white w-8"
                  : "bg-white/40 hover:bg-white/60"
              }`}
              aria-label={`切換到第 ${index + 1} 張`}
            />
          ))}
        </div>
      </section>

      {/* Brand Features */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <SectionTitle className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">為什麼選擇 Neil Freediving？</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              我們不只是教潛水，更重視每位學員的安全與成長體驗
            </p>
          </SectionTitle>
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StaggerItem>
              <Card className="h-full">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>安全第一</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-muted-foreground">
                    嚴格的安全標準與完整的風險管理，每位教練都具備國際認證與豐富經驗
                  </p>
                </CardContent>
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card className="h-full">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-secondary" />
                  </div>
                  <CardTitle>小班教學</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-muted-foreground">
                    每梯次限制人數，確保每位學員都能獲得充分的關注與指導
                  </p>
                </CardContent>
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card className="h-full">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                    <Camera className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle>專業攝影</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-muted-foreground">
                    免費水下攝影服務，為您記錄每一個珍貴的海洋時刻
                  </p>
                </CardContent>
              </Card>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* Course Roadmap */}
      <section className="py-20">
        <div className="container">
          <SectionTitle className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">課程學習路徑圖</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              從新手到進階，我們提供完整的學習路徑
            </p>
          </SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FadeInLeft delay={0.1}>
              <Card className="border-2 border-primary/20 h-full">
                <CardHeader className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <Waves className="h-6 w-6 text-primary" />
                    <CardTitle>自由潛水學習路徑</CardTitle>
                  </div>
                  <CardDescription>一口氣，探索內在的寧靜與力量</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex flex-col items-center text-center">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold mb-2">1</div>
                      <p className="font-medium">AIDA 2</p>
                      <p className="text-sm text-muted-foreground">入門課程，建立基礎技巧</p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold mb-2">2</div>
                      <p className="font-medium">AIDA 3</p>
                      <p className="text-sm text-muted-foreground">進階訓練，深度與技術提升</p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold mb-2">3</div>
                      <p className="font-medium">專項進階課程</p>
                      <p className="text-sm text-muted-foreground">平壓、躬身、救援、無蹼等專項技能</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeInLeft>
            <FadeInRight delay={0.2}>
              <Card className="border-2 border-secondary/20 h-full">
                <CardHeader className="text-center">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <Award className="h-6 w-6 text-secondary" />
                    <CardTitle>水肺潛水學習路徑</CardTitle>
                  </div>
                  <CardDescription>背上氣瓶，探索海底的奇幻世界</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex flex-col items-center text-center">
                      <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center text-sm font-bold mb-2">1</div>
                      <p className="font-medium">Open Water Diver</p>
                      <p className="text-sm text-muted-foreground">入門認證，開啟水肺潛水之旅</p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center text-sm font-bold mb-2">2</div>
                      <p className="font-medium">Advanced Open Water</p>
                      <p className="text-sm text-muted-foreground">進階認證，擴展潛水範圍</p>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <div className="h-8 w-8 rounded-full bg-secondary/10 flex items-center justify-center text-sm font-bold mb-2">3</div>
                      <p className="font-medium">專長課程</p>
                      <p className="text-sm text-muted-foreground">夜潛、沉船、中性浮力、水推等專項</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </FadeInRight>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <FadeInUp>
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold mb-2">熱門課程</h2>
                <p className="text-muted-foreground">精選課程，開啟您的潛水之旅</p>
              </div>
              <Link href="/courses">
                <div className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 border border-input bg-background hover:bg-accent hover:text-accent-foreground">
                  查看全部
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </Link>
            </div>
          </FadeInUp>
          {coursesLoading ? (
            <div className="text-center py-12">載入中...</div>
          ) : featuredCourses && featuredCourses.length > 0 ? (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredCourses.slice(0, 3).map((course) => (
                <StaggerItem key={course.id}>
                  <CourseCard course={course} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground">目前沒有熱門課程</div>
          )}
        </div>
      </section>

      {/* Featured Trips */}
      <section className="py-20">
        <div className="container">
          <FadeInUp>
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold mb-2">潛旅精選</h2>
                <p className="text-muted-foreground">跟著我們一起探索台灣美麗的潛點</p>
              </div>
              <Link href="/trips">
                <div className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 border border-input bg-background hover:bg-accent hover:text-accent-foreground">
                  查看全部
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </Link>
            </div>
          </FadeInUp>
          {tripsLoading ? (
            <div className="text-center py-12">載入中...</div>
          ) : featuredTrips && featuredTrips.length > 0 ? (
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredTrips.slice(0, 3).map((trip) => (
                <StaggerItem key={trip.id}>
                  <TripCard trip={trip} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground">目前沒有潛旅行程</div>
          )}
        </div>
      </section>

      {/* Student Stories */}
      {featuredStories && featuredStories.length > 0 && (
        <section className="py-20 bg-muted/30">
          <div className="container">
            <SectionTitle className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">學員見證</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                聽聽學員們的真實分享
              </p>
            </SectionTitle>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredStories.slice(0, 3).map((story) => (
                <StaggerItem key={story.id}>
                  <Card className="h-full">
                    {story.photo && (
                      <ResponsiveImage
                        src={story.photo}
                        alt={story.studentName}
                        aspectRatio="1/1"
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                      />
                    )}
                    <CardHeader>
                      <CardTitle className="line-clamp-2">{story.title}</CardTitle>
                      <CardDescription>{story.studentName}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {story.content?.substring(0, 150)}...
                      </p>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* Latest Blog Posts */}
      {featuredPosts && featuredPosts.length > 0 && (
        <section className="py-20">
          <div className="container">
            <FadeInUp>
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h2 className="text-3xl font-bold mb-2">最新文章</h2>
                  <p className="text-muted-foreground">潛水知識、技巧分享與潛點介紹</p>
                </div>
                <Link href="/blog">
                  <div className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 border border-input bg-background hover:bg-accent hover:text-accent-foreground">
                    查看全部
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </div>
                </Link>
              </div>
            </FadeInUp>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPosts.map((post) => (
                <StaggerItem key={post.id}>
                  <PostCard post={post} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <ScaleIn>
        <section className="py-20 bg-gradient-to-br from-primary to-secondary">
          <div className="container text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              準備好開始您的潛水之旅了嗎？
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              立即預約免費諮詢，讓我們為您規劃最適合的課程
            </p>
            <Link href="/contact">
              <div className="inline-flex items-center justify-center rounded-md text-sm font-medium h-11 px-8 bg-secondary text-secondary-foreground">
                立即預約諮詢
                <ArrowRight className="ml-2 h-5 w-5" />
              </div>
            </Link>
          </div>
        </section>
      </ScaleIn>
    </div>
  );
}
