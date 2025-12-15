import { adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { getDb } from "./db";
import { courses, trips, posts, stories, faqs, registrations, schedules, media, heroSlides } from "../drizzle/schema";
import { eq, sql } from "drizzle-orm";

export const adminRouter = router({
  // Image Upload (Legacy - single size)
  uploadImage: adminProcedure
    .input(z.object({
      filename: z.string(),
      data: z.string(), // base64
      contentType: z.string(),
    }))
    .mutation(async ({ input }) => {
      const { storagePut } = await import("./storage");
      
      // 移除 base64 前綴
      const base64Data = input.data.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      
      // 生成唯一檔名
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(7);
      const ext = input.filename.split(".").pop() || "jpg";
      const key = `uploads/${timestamp}-${randomStr}.${ext}`;
      
      const { url } = await storagePut(key, buffer, input.contentType);
      return { url, key };
    }),

  // Responsive Image Upload (Auto-generate multiple sizes)
  uploadResponsiveImage: adminProcedure
    .input(z.object({
      filename: z.string(),
      data: z.string(), // base64
    }))
    .mutation(async ({ input }) => {
      const { storagePut } = await import("./storage");
      
      // 移除 base64 前綴
      const base64Data = input.data.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      
      // 生成唯一檔名
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).substring(7);
      const ext = input.filename.split(".").pop() || "jpg";
      const contentType = `image/${ext === "png" ? "png" : ext === "webp" ? "webp" : "jpeg"}`;
      const key = `uploads/${timestamp}-${randomStr}.${ext}`;
      
      const { url } = await storagePut(key, buffer, contentType);
      return { url, key };
    }),

  // Dashboard Statistics
  stats: adminProcedure.query(async () => {
    const database = await getDb();
    if (!database) throw new Error("Database not available");

    const [courseCount] = await database.select({ count: sql<number>`COUNT(*)` }).from(courses);
    const [tripCount] = await database.select({ count: sql<number>`COUNT(*)` }).from(trips);
    const [postCount] = await database.select({ count: sql<number>`COUNT(*)` }).from(posts);
    const [storyCount] = await database.select({ count: sql<number>`COUNT(*)` }).from(stories);
    const [faqCount] = await database.select({ count: sql<number>`COUNT(*)` }).from(faqs);
    const [registrationCount] = await database.select({ count: sql<number>`COUNT(*)` }).from(registrations);

    return {
      courses: courseCount?.count || 0,
      trips: tripCount?.count || 0,
      posts: postCount?.count || 0,
      stories: storyCount?.count || 0,
      faqs: faqCount?.count || 0,
      registrations: registrationCount?.count || 0,
    };
  }),

  // Course Management
  courses: router({
    create: adminProcedure
      .input(z.object({
        courseTypeId: z.number(),
        title: z.string(),
        slug: z.string(),
        description: z.string(),
        duration: z.string(),
        price: z.number(),
        earlyBirdPrice: z.number().optional(),
        earlyBirdDeadline: z.string().optional(),
        level: z.string(),
        prerequisites: z.string().optional(),
        coverImage: z.string().optional(),
        featured: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { earlyBirdDeadline, ...restInput } = input;
        const values: any = { ...restInput };
        
        if (earlyBirdDeadline) {
          values.earlyBirdDeadline = new Date(earlyBirdDeadline);
        }

        const [result] = await database.insert(courses).values(values);
        return { id: result.insertId, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        courseTypeId: z.number().optional(),
        title: z.string().optional(),
        slug: z.string().optional(),
        description: z.string().optional(),
        duration: z.string().optional(),
        price: z.number().optional(),
        earlyBirdPrice: z.number().optional(),
        earlyBirdDeadline: z.string().optional(),
        level: z.string().optional(),
        prerequisites: z.string().optional(),
        coverImage: z.string().optional(),
        featured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { id, earlyBirdDeadline, ...updateData } = input;
        const finalUpdateData: any = { ...updateData };
        
        if (earlyBirdDeadline !== undefined) {
          finalUpdateData.earlyBirdDeadline = earlyBirdDeadline ? new Date(earlyBirdDeadline) : null;
        }
        
        await database.update(courses).set(finalUpdateData).where(eq(courses.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        await database.delete(courses).where(eq(courses.id, input.id));
        return { success: true };
      }),

    duplicate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        // 獲取原始課程資料
        const [originalCourse] = await database.select().from(courses).where(eq(courses.id, input.id)).limit(1);
        if (!originalCourse) throw new Error("課程不存在");

        // 建立複製的課程，修改標題和 slug
        const timestamp = Date.now();
        const newCourse = {
          ...originalCourse,
          id: undefined, // 移除 ID 讓資料庫自動生成
          title: `${originalCourse.title} (複製)`,
          slug: `${originalCourse.slug}-copy-${timestamp}`,
          featured: false, // 複製的課程預設不是精選
          createdAt: undefined, // 讓資料庫使用當前時間
          updatedAt: undefined,
        };

        const [result] = await database.insert(courses).values(newCourse as any);
        return { id: result.insertId, success: true };
      }),
  }),

  // Trip Management
  trips: router({
    create: adminProcedure
      .input(z.object({
        title: z.string(),
        slug: z.string(),
        destination: z.string(),
        description: z.string(),
        duration: z.string(),
        price: z.number(),
        startDate: z.date(),
        endDate: z.date(),
        maxParticipants: z.number(),
        itinerary: z.string().optional(),
        accommodation: z.string().optional(),
        transportation: z.string().optional(),
        coverImage: z.string().optional(),
        featured: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const [result] = await database.insert(trips).values(input);
        return { id: result.insertId, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        slug: z.string().optional(),
        destination: z.string().optional(),
        description: z.string().optional(),
        duration: z.string().optional(),
        price: z.number().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        maxParticipants: z.number().optional(),
        itinerary: z.string().optional(),
        accommodation: z.string().optional(),
        transportation: z.string().optional(),
        coverImage: z.string().optional(),
        featured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { id, ...updateData } = input;
        await database.update(trips).set(updateData).where(eq(trips.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        await database.delete(trips).where(eq(trips.id, input.id));
        return { success: true };
      }),
  }),

  // Post Management
  posts: router({
    create: adminProcedure
      .input(z.object({
        categoryId: z.number(),
        title: z.string(),
        slug: z.string(),
        excerpt: z.string(),
        content: z.string(),
        tags: z.string().optional(),
        coverImage: z.string().optional(),
        featured: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const [result] = await database.insert(posts).values(input);
        return { id: result.insertId, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        title: z.string().optional(),
        slug: z.string().optional(),
        excerpt: z.string().optional(),
        content: z.string().optional(),
        tags: z.string().optional(),
        coverImage: z.string().optional(),
        featured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { id, ...updateData } = input;
        await database.update(posts).set(updateData).where(eq(posts.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        await database.delete(posts).where(eq(posts.id, input.id));
        return { success: true };
      }),
  }),

  // Story Management
  stories: router({
    create: adminProcedure
      .input(z.object({
        studentName: z.string(),
        title: z.string(),
        content: z.string(),
        photo: z.string().optional(),
        relatedCourseId: z.number().optional(),
        featured: z.boolean().default(false),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const [result] = await database.insert(stories).values(input);
        return { id: result.insertId, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        studentName: z.string().optional(),
        title: z.string().optional(),
        content: z.string().optional(),
        photo: z.string().optional(),
        relatedCourseId: z.number().optional(),
        featured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { id, ...updateData } = input;
        await database.update(stories).set(updateData).where(eq(stories.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        await database.delete(stories).where(eq(stories.id, input.id));
        return { success: true };
      }),
  }),

  // FAQ Management
  faqs: router({
    create: adminProcedure
      .input(z.object({
        category: z.string(),
        question: z.string(),
        answer: z.string(),
        order: z.number().default(0),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const [result] = await database.insert(faqs).values(input);
        return { id: result.insertId, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        category: z.string().optional(),
        question: z.string().optional(),
        answer: z.string().optional(),
        order: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { id, ...updateData } = input;
        await database.update(faqs).set(updateData).where(eq(faqs.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        await database.delete(faqs).where(eq(faqs.id, input.id));
        return { success: true };
      }),
  }),

  // Registration Management
  registrations: router({  
    list: adminProcedure
      .input(z.object({
        type: z.enum(["course", "trip", "inquiry", "all"]).optional(),
        search: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        let query = database.select().from(registrations);
        
        // TODO: Add filtering logic based on input
        // For now, return all registrations ordered by creation date
        const results = await query.orderBy(sql`${registrations.createdAt} DESC`);
        return results;
      }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const [result] = await database.select().from(registrations).where(eq(registrations.id, input.id));
        return result;
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        await database.delete(registrations).where(eq(registrations.id, input.id));
        return { success: true };
      }),
  }),

  // Schedule Management (課程梯次)
  schedules: router({
    list: adminProcedure
      .input(z.object({ courseId: z.number() }))
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const results = await database.select().from(schedules).where(eq(schedules.courseId, input.courseId));
        return results;
      }),

    create: adminProcedure
      .input(z.object({
        courseId: z.number(),
        startDate: z.date(),
        endDate: z.date().optional(),
        maxStudents: z.number(),
        status: z.enum(["available", "full", "waitlist"]).default("available"),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const [result] = await database.insert(schedules).values(input);
        return { id: result.insertId, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        maxStudents: z.number().optional(),
        currentStudents: z.number().optional(),
        status: z.enum(["available", "full", "waitlist"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { id, ...updateData } = input;
        await database.update(schedules).set(updateData).where(eq(schedules.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        await database.delete(schedules).where(eq(schedules.id, input.id));
        return { success: true };
      }),
  }),

  // Media Library Management
  media: router({
    list: adminProcedure
      .input(z.object({
        tags: z.array(z.string()).optional(),
      }).optional())
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        let query = database.select().from(media);
        
        // TODO: Filter by tags if needed
        const results = await query.orderBy(sql`${media.createdAt} DESC`);
        
        return results.map(m => ({
          ...m,
          tags: m.tags ? JSON.parse(m.tags) : [],
        }));
      }),

    create: adminProcedure
      .input(z.object({
        fileName: z.string(),
        fileKey: z.string(),
        url: z.string(),
        mimeType: z.string().optional(),
        fileSize: z.number().optional(),
        width: z.number().optional(),
        height: z.number().optional(),
        tags: z.array(z.string()).optional(),
        uploadedBy: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const tagsJson = input.tags ? JSON.stringify(input.tags) : null;
        const uploadedBy = input.uploadedBy || ctx.user?.id;

        const [result] = await database.insert(media).values({
          ...input,
          tags: tagsJson,
          uploadedBy,
        });
        
        return { id: result.insertId, success: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        fileName: z.string().optional(),
        tags: z.array(z.string()).optional(),
      }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        const { id, tags, ...updateData } = input;
        const tagsJson = tags ? JSON.stringify(tags) : undefined;

        await database.update(media).set({
          ...updateData,
          ...(tagsJson !== undefined && { tags: tagsJson }),
        }).where(eq(media.id, id));
        
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");

        // Get media info before deletion to remove from S3
        const [mediaItem] = await database.select().from(media).where(eq(media.id, input.id));
        
        if (mediaItem) {
          // TODO: Optionally delete from S3
          // const { storageDelete } = await import("./storage");
          // await storageDelete(mediaItem.fileKey);
        }

        await database.delete(media).where(eq(media.id, input.id));
        return { success: true };
      }),
  }),

  // Hero Slides Management
  heroSlides: router({
    list: adminProcedure.query(async () => {
      const database = await getDb();
      if (!database) throw new Error("Database not available");
      return database.select().from(heroSlides).orderBy(heroSlides.order);
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const [slide] = await database.select().from(heroSlides).where(eq(heroSlides.id, input.id));
        return slide;
      }),

    create: adminProcedure
      .input(
        z.object({
          title: z.string(),
          subtitle: z.string().nullable(),
          image: z.string().nullable(),
          buttonText: z.string().nullable(),
          buttonLink: z.string().nullable(),
          order: z.number(),
          active: z.boolean(),
        })
      )
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const [result] = await database.insert(heroSlides).values(input);
        return { id: Number(result.insertId) };
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string(),
          subtitle: z.string().nullable(),
          image: z.string().nullable(),
          buttonText: z.string().nullable(),
          buttonLink: z.string().nullable(),
          order: z.number(),
          active: z.boolean(),
        })
      )
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const { id, ...data } = input;
        await database.update(heroSlides).set(data).where(eq(heroSlides.id, id));
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        await database.delete(heroSlides).where(eq(heroSlides.id, input.id));
        return { success: true };
      }),

    toggleActive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        const [slide] = await database.select().from(heroSlides).where(eq(heroSlides.id, input.id));
        if (!slide) throw new Error("Slide not found");
        await database.update(heroSlides).set({ active: !slide.active }).where(eq(heroSlides.id, input.id));
        return { success: true };
      }),

    updateOrder: adminProcedure
      .input(
        z.object({
          updates: z.array(
            z.object({
              id: z.number(),
              order: z.number(),
            })
          ),
        })
      )
      .mutation(async ({ input }) => {
        const database = await getDb();
        if (!database) throw new Error("Database not available");
        // Update each slide's order
        for (const update of input.updates) {
          await database.update(heroSlides).set({ order: update.order }).where(eq(heroSlides.id, update.id));
        }
        return { success: true };
      }),
  }),
});
