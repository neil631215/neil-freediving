import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { usePageTracking } from "./hooks/usePageTracking";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import FloatingCTA from "./components/FloatingCTA";
import Home from "./pages/Home";
import Courses from "./pages/Courses";
import CourseDetailPage from "./pages/CourseDetail";
import Trips from "./pages/Trips";
import TripDetail from "./pages/TripDetail";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Community from "./pages/Community";
import Stories from "./pages/Stories";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Register from "./pages/Register";
import RegistrationSuccess from "./pages/RegistrationSuccess";
import AdminLayout from "./components/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import SystemInfo from "./pages/admin/SystemInfo";
import AdminCourses from "./pages/admin/Courses";
import CourseList from "@/pages/admin/CourseList";
import CourseForm from "@/pages/admin/CourseForm";
import AdminCourseDetail from "@/pages/admin/CourseDetail";
import TripList from "./pages/admin/TripList";
import TripForm from "./pages/admin/TripForm";
import PostList from "./pages/admin/PostList";
import PostForm from "./pages/admin/PostForm";
import StoryList from "./pages/admin/StoryList";
import StoryForm from "./pages/admin/StoryForm";
import FaqList from "@/pages/admin/FaqList";
import FaqForm from "@/pages/admin/FaqForm";
import RegistrationList from "@/pages/admin/RegistrationList";
import MediaLibrary from "@/pages/admin/MediaLibrary";
import HeroSlides from "./pages/admin/HeroSlides";
import HeroSlideForm from "./pages/admin/HeroSlideForm";
import ScheduleList from "./pages/admin/ScheduleList";
import { motion, AnimatePresence } from "framer-motion";

// 頁面過場動畫配置
const pageVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  in: {
    opacity: 1,
    y: 0,
  },
  out: {
    opacity: 0,
    y: -8,
  },
};

const pageTransition = {
  type: "tween" as const,
  ease: "easeInOut" as const,
  duration: 0.5,
};

// 帶有過場動畫的頁面包裝器
function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      {children}
    </motion.div>
  );
}

function Router() {
  const [location] = useLocation();
  
  return (
    <Switch>
      {/* Admin Routes */}
      <Route path="/admin" nest>
        <AdminLayout>
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <Switch>
                <Route path="/" component={Dashboard} />
                <Route path="/system" component={SystemInfo} />
                <Route path="/hero-slides" component={HeroSlides} />
                <Route path="/hero-slides/new" component={HeroSlideForm} />
                <Route path="/hero-slides/:id" component={HeroSlideForm} />
                <Route path="/courses" component={CourseList} />
                <Route path="/courses/new" component={CourseForm} />
                <Route path="/courses/:courseId/schedules" component={ScheduleList} />
                <Route path="/courses/:id/detail" component={AdminCourseDetail} />
                <Route path="/courses/:id" component={CourseForm} />
                <Route path="/trips" component={TripList} />
                <Route path="/trips/new" component={TripForm} />
                <Route path="/trips/:id" component={TripForm} />
                <Route path="/posts" component={PostList} />
                <Route path="/posts/new" component={PostForm} />
                <Route path="/posts/:id" component={PostForm} />
                <Route path="/stories" component={StoryList} />
                <Route path="/stories/new" component={StoryForm} />
                <Route path="/stories/:id" component={StoryForm} />
                <Route path="/faqs" component={FaqList} />
                <Route path="/faqs/new" component={FaqForm} />
                <Route path="/faqs/:id" component={FaqForm} />
                <Route path="/registrations" component={RegistrationList} />
                <Route path="/media" component={MediaLibrary} />
                <Route component={NotFound} />
              </Switch>
            </motion.div>
          </AnimatePresence>
        </AdminLayout>
      </Route>

      {/* Public Routes */}
      <Route>
        <div className="flex flex-col min-h-screen">
          <Navigation />
          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial="initial"
                animate="in"
                exit="out"
                variants={pageVariants}
                transition={pageTransition}
              >
                <Switch>
                  <Route path="/" component={Home} />
                  <Route path="/courses" component={Courses} />
                  <Route path="/courses/:id" component={CourseDetailPage} />
                  <Route path="/trips" component={Trips} />
                  <Route path="/trips/:slug" component={TripDetail} />
                  <Route path="/blog" component={Blog} />
                  <Route path="/blog/:slug" component={BlogPost} />
                  <Route path="/community" component={Community} />
                  <Route path="/stories" component={Stories} />
                  <Route path="/about" component={About} />
                  <Route path="/contact" component={Contact} />
                  <Route path="/faq" component={FAQ} />
                  <Route path="/register" component={Register} />
                  <Route path="/registration-success" component={RegistrationSuccess} />
                  <Route path="/404" component={NotFound} />
                  <Route component={NotFound} />
                </Switch>
              </motion.div>
            </AnimatePresence>
          </main>
          <Footer />
          <FloatingCTA />
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  // 追蹤頁面瀏覽
  usePageTracking();
  
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
