import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Heart, Camera, Award } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";

export default function About() {
  return (
    <div className="min-h-screen">
      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "關於我們" }]} />
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary to-secondary py-20 mt-4">
        <div className="container text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            關於我們
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Neil Freediving - 用心陪伴每一位學員探索海洋
          </p>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-20">
        <div className="container max-w-4xl">
          <h2 className="text-3xl font-bold mb-6 text-center">品牌故事</h2>
          <div className="prose prose-lg max-w-none">
            <p>
              Neil Freediving 成立於 2018 年，由一群熱愛海洋的潛水教練共同創立。我們相信，潛水不只是一項運動，更是一種與海洋對話、與自己對話的方式。
            </p>
            <p>
              無論是自由潛水的寧靜優雅，還是水肺潛水的探索冒險，我們都希望透過專業、安全、溫暖的教學方式，讓每一位學員都能找到屬於自己的海洋節奏。
            </p>
            <p>
              多年來，我們已經陪伴超過 1000 位學員完成潛水夢想，從完全不會游泳的新手，到挑戰深度極限的進階潛水員，每一個故事都是我們持續前進的動力。
            </p>
          </div>
        </div>
      </section>

      {/* Teaching Philosophy */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <h2 className="text-3xl font-bold mb-12 text-center">教學理念</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>安全第一</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-sm text-muted-foreground">
                  嚴格遵守國際安全標準，完整的風險管理與緊急應變訓練，讓每位學員都能安心學習。
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Heart className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle>溫暖陪伴</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-sm text-muted-foreground">
                  小班制教學，教練與學員比例不超過 1:4，確保每位學員都能獲得充分的關注與指導。
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <Camera className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>記錄美好</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-sm text-muted-foreground">
                  免費提供專業水下攝影服務，為每位學員記錄珍貴的海洋時刻。
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Award className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>專業認證</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-center text-sm text-muted-foreground">
                  所有教練皆持有國際認證（AIDA、SSI、PADI），並定期進修最新教學技術。
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Instructors */}
      <section className="py-20">
        <div className="container">
          <h2 className="text-3xl font-bold mb-12 text-center">教練團隊</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card>
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"
                  alt="Neil"
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle>Neil</CardTitle>
                <p className="text-sm text-muted-foreground">創辦人 / 首席教練</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  AIDA Master Instructor、PADI Course Director，擁有 15 年教學經驗，專精自由潛水與水肺潛水教學。
                </p>
              </CardContent>
            </Card>

            <Card>
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400"
                  alt="Sarah"
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle>Sarah</CardTitle>
                <p className="text-sm text-muted-foreground">自由潛水教練</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  SSI Level 3 Instructor，擅長平壓技巧教學，曾獲台灣自由潛水錦標賽女子組冠軍。
                </p>
              </CardContent>
            </Card>

            <Card>
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400"
                  alt="Kevin"
                  className="w-full h-full object-cover"
                />
              </div>
              <CardHeader>
                <CardTitle>Kevin</CardTitle>
                <p className="text-sm text-muted-foreground">水肺潛水教練</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  PADI Master Instructor，專精技術潛水與沉船探索，擁有超過 3000 次潛水經驗。
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
