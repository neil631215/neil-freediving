import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Award, Briefcase, Star } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";

// 靜態教練資料
const instructors = [
  {
    id: 1,
    name: "Neil",
    title: "主教練",
    certifications: ["AIDA 4星教練", "SSI 自由潛水教練"],
    experience: "10年以上教學經驗",
    specialties: ["深度訓練", "平壓技巧", "心理調適"],
    bio: "熱愛海洋，致力於推廣自由潛水運動，幫助學員安全地探索水下世界。",
    image: null,
  },
];

export default function Instructors() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* 麵包屑導覽 */}
      <div className="container pt-4">
        <Breadcrumb items={[{ label: "教練團隊" }]} />
      </div>

      {/* Header */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/5 to-background py-16 mt-4">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">教練團隊</h1>
            <p className="text-lg text-muted-foreground">
              我們的教練團隊擁有豐富的教學經驗與專業認證,致力於提供最優質的自由潛水教學。
            </p>
          </div>
        </div>
      </section>

      {/* Instructors List */}
      <section className="py-16">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {instructors.map((instructor) => (
              <div
                key={instructor.id}
                className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
              >
                {/* Photo */}
                <div className="aspect-[4/3] bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                  {instructor.image ? (
                    <img
                      src={instructor.image}
                      alt={instructor.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-primary/30 flex items-center justify-center">
                      <span className="text-4xl font-bold text-primary">
                        {instructor.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-6 space-y-4">
                  <div className="text-center">
                    <h3 className="text-xl font-bold">{instructor.name}</h3>
                    <p className="text-primary font-medium">{instructor.title}</p>
                  </div>

                  <p className="text-muted-foreground text-sm text-center">
                    {instructor.bio}
                  </p>

                  {/* Certifications */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Award className="w-4 h-4 text-primary" />
                      <span className="font-medium">認證</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {instructor.certifications.map((cert, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full"
                        >
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Experience */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Briefcase className="w-4 h-4" />
                    <span>{instructor.experience}</span>
                  </div>

                  {/* Specialties */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-amber-500" />
                      <span className="font-medium">專長</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {instructor.specialties.map((specialty, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-accent/50 px-2 py-1 rounded-full"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
