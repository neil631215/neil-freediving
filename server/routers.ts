import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { getPostViewStats } from "./db";
import * as mediaDb from "./mediaDb";
import * as inventoryDb from "./inventoryDb";
import { adminRouter } from "./adminRouter";
import { calculatePrice } from "@shared/priceCalculator";

export const appRouter = router({
  system: systemRouter,
  admin: adminRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Course Types
  courseTypes: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCourseTypes();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getCourseTypeBySlug(input.slug);
      }),
  }),

  // Courses
  courses: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCourses();
    }),
    listWithStats: publicProcedure.query(async () => {
      const courses = await db.getAllCourses();
      const coursesWithStats = await Promise.all(
        courses.map(async (course: any) => {
          const stats = await db.getCourseViewStats(course.id);
          return { ...course, ...stats };
        })
      );
      return coursesWithStats;
    }),
    featured: publicProcedure.query(async () => {
      return await db.getFeaturedCourses();
    }),
    byType: publicProcedure
      .input(z.object({ courseTypeId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCoursesByType(input.courseTypeId);
      }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getCourseBySlug(input.slug);
      }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCourseById(input.id);
      }),
  }),

  // Schedules
  schedules: router({
    byCourse: publicProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ input }) => {
        return await db.getSchedulesByCourseId(input.courseId);
      }),
    upcoming: publicProcedure.query(async () => {
      return await db.getUpcomingSchedules();
    }),
  }),

  // Trips
  trips: router({
    list: publicProcedure.query(async () => {
      return await db.getAllTrips();
    }),
    listWithStats: publicProcedure.query(async () => {
      const trips = await db.getAllTrips();
      const tripsWithStats = await Promise.all(
        trips.map(async (trip: any) => {
          const stats = await db.getTripViewStats(trip.id);
          return { ...trip, ...stats };
        })
      );
      return tripsWithStats;
    }),
    featured: publicProcedure.query(async () => {
      return await db.getFeaturedTrips();
    }),
    byDestination: publicProcedure
      .input(z.object({ destination: z.string() }))
      .query(async ({ input }) => {
        return await db.getTripsByDestination(input.destination);
      }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getTripBySlug(input.slug);
      }),
  }),

  // Blog Posts
  post: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPosts();
    }),
    listWithStats: publicProcedure.query(async () => {
      const posts = await db.getAllPosts();
      const postsWithStats = await Promise.all(
        posts.map(async (post: any) => {
          const stats = await getPostViewStats(post.id);
          return { ...post, ...stats };
        })
      );
      return postsWithStats;
    }),
    featured: publicProcedure.query(async () => {
      return await db.getFeaturedPosts();
    }),
    byCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPostsByCategory(input.categoryId);
      }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getPostById(input.id);
      }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getPostBySlug(input.slug);
      }),
  }),

  // Post Categories
  postCategories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPostCategories();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getPostCategoryBySlug(input.slug);
      }),
  }),

  // Stories
  stories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllStories();
    }),
    featured: publicProcedure.query(async () => {
      return await db.getFeaturedStories();
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getStoryById(input.id);
      }),
  }),

  // FAQs
  faqs: router({
    list: publicProcedure.query(async () => {
      return await db.getAllFAQs();
    }),
    byCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return await db.getFAQsByCategory(input.category);
      }),
  }),

  // Registrations
  registrations: router({
    create: publicProcedure
      .input(z.object({
        type: z.enum(["course", "trip", "inquiry"]),
        relatedId: z.number().optional(),
        scheduleId: z.number().optional(),
        name: z.string().min(1),
        lineId: z.string().optional(),
        email: z.string().email(),
        phone: z.string().optional(),
        experience: z.string().optional(),
        message: z.string().optional(),
        source: z.string().optional(),
        participantCount: z.number().min(1).default(1),
      }))
      .mutation(async ({ input }) => {
        // 檢查庫存
        if (input.type === "course" && input.scheduleId) {
          const availability = await inventoryDb.checkScheduleAvailability(
            input.scheduleId,
            input.participantCount
          );
          if (!availability.available) {
            throw new Error(availability.reason || "課程已額滿");
          }
        } else if (input.type === "trip" && input.relatedId) {
          const availability = await inventoryDb.checkTripAvailability(
            input.relatedId,
            input.participantCount
          );
          if (!availability.available) {
            throw new Error(availability.reason || "潛旅已額滿");
          }
        }

        // 建立報名記錄
        const registration = await db.createRegistration(input);

        // 更新庫存
        if (input.type === "course" && input.scheduleId) {
          await inventoryDb.updateScheduleInventory(input.scheduleId, input.participantCount);
        } else if (input.type === "trip" && input.relatedId) {
          await inventoryDb.updateTripInventory(input.relatedId, input.participantCount);
        }

        // 發送通知給管理員
        const { notifyOwner } = await import("./_core/notification");
        const typeLabels: Record<string, string> = {
          course: "課程",
          trip: "潛旅",
          inquiry: "諮詢",
        };

        await notifyOwner({
          title: `新報名通知：${typeLabels[input.type] || input.type}`,
          content: `姓名：${input.name}\nEmail：${input.email}\n電話：${input.phone || "未提供"}\nLINE ID：${input.lineId || "未提供"}\n人數：${input.participantCount}\n潛水經驗：${input.experience || "未提供"}\n訊息：${input.message || "無"}`,
        }).catch((error) => {
          console.error("Failed to send notification:", error);
        });

        // TODO: 發送確認信給報名者（需要整合郵件服務）

        return { success: true, id: registration.id };
      }),
    
    calculatePrice: publicProcedure
      .input(z.object({
        type: z.enum(["course", "trip"]),
        id: z.number(),
        scheduleId: z.number().optional(),
        participantCount: z.number().min(1).default(1),
      }))
      .query(async ({ input }) => {
        if (input.type === "course") {
          const course = await db.getCourseById(input.id);
          if (!course) throw new Error("Course not found");

          return calculatePrice({
            basePrice: course.price,
            earlyBirdPrice: course.earlyBirdPrice,
            earlyBirdDeadline: course.earlyBirdDeadline,
            groupDiscountThreshold: course.groupDiscountThreshold,
            groupDiscountPrice: course.groupDiscountPrice,
            participantCount: input.participantCount,
          });
        } else {
          const trip = await db.getTripById(input.id);
          if (!trip) throw new Error("Trip not found");

          return calculatePrice({
            basePrice: trip.price,
            earlyBirdPrice: trip.earlyBirdPrice,
            earlyBirdDeadline: trip.earlyBirdDeadline,
            groupDiscountThreshold: trip.groupDiscountThreshold,
            groupDiscountPrice: trip.groupDiscountPrice,
            participantCount: input.participantCount,
          });
        }
      }),
  }),

  // Media Library
  media: router({
    list: publicProcedure
      .input(z.object({
        category: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await mediaDb.getAllMedia(input || {});
      }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await mediaDb.getMediaById(input.id);
      }),
    categories: publicProcedure.query(async () => {
      return await mediaDb.getMediaCategories();
    }),
  }),

  // Analytics
  analytics: router({
    // 記錄頁面瀏覽
    trackView: publicProcedure
      .input(z.object({
        path: z.string(),
        referrer: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const ipAddress = ctx.req.headers['x-forwarded-for'] as string || 
                         ctx.req.headers['x-real-ip'] as string || 
                         ctx.req.socket.remoteAddress || '';
        const userAgent = ctx.req.headers['user-agent'] || '';

        await db.recordPageView({
          path: input.path,
          ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress.split(',')[0],
          userAgent,
          referrer: input.referrer,
        });

        return { success: true };
      }),

    // 獲取統計數據（僅管理員可訪問）
    getStats: protectedProcedure.query(async ({ ctx }) => {
      // 檢查是否為管理員
      if (ctx.user.role !== 'admin') {
        throw new Error('Unauthorized');
      }

      const [totalViews, todayViews, uniqueVisitors, topPages] = await Promise.all([
        db.getTotalPageViews(),
        db.getPageViewStats(),
        db.getUniqueVisitors(),
        db.getTopPages(10),
      ]);

      return {
        totalViews,
        todayViews,
        uniqueVisitors,
        topPages,
      };
    }),
  }),

  // Hero Slides
  heroSlides: router({
    list: publicProcedure.query(async () => {
      return await db.getActiveHeroSlides();
    }),
    recordView: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.incrementHeroSlideViews(input.id);
        return { success: true };
      }),
    recordClick: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.incrementHeroSlideClicks(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
