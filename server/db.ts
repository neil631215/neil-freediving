import { and, asc, count, desc, eq, gte, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  courseTypes,
  courses,
  schedules,
  trips,
  postCategories,
  posts,
  stories,
  faqs,
  registrations,
  heroSlides,
  InsertCourseType,
  InsertCourse,
  InsertSchedule,
  InsertTrip,
  InsertPostCategory,
  InsertPost,
  InsertStory,
  InsertFaq,
  InsertRegistration,
  pageViews,
  InsertPageView
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Management ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    // Always check if user is owner and set admin role
    if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    } else if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Course Types ============

export async function getAllCourseTypes() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(courseTypes);
}

export async function getCourseTypeBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(courseTypes).where(eq(courseTypes.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Courses ============

export async function getAllCourses() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(courses).orderBy(desc(courses.createdAt));
}

export async function getFeaturedCourses() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(courses).where(eq(courses.featured, true)).orderBy(desc(courses.createdAt));
}

export async function getCoursesByType(courseTypeId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(courses).where(eq(courses.courseTypeId, courseTypeId)).orderBy(desc(courses.createdAt));
}

export async function getCourseBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getCourseById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(courses).where(eq(courses.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Schedules ============

export async function getScheduleById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(schedules).where(eq(schedules.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSchedulesByCourseId(courseId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(schedules).where(eq(schedules.courseId, courseId)).orderBy(schedules.startDate);
}

export async function getUpcomingSchedules() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select().from(schedules).where(and(
    eq(schedules.status, 'available')
  )).orderBy(schedules.startDate).limit(10);
}

// ============ Trips ============

export async function getAllTrips() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(trips).orderBy(desc(trips.startDate));
}

export async function getFeaturedTrips() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(trips).where(eq(trips.featured, true)).orderBy(desc(trips.startDate));
}

export async function getTripsByDestination(destination: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(trips).where(eq(trips.destination, destination)).orderBy(desc(trips.startDate));
}

export async function getTripBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(trips).where(eq(trips.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getTripById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(trips).where(eq(trips.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Blog Posts ============

export async function getAllPosts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(posts).orderBy(desc(posts.createdAt));
}

export async function getFeaturedPosts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(posts).where(eq(posts.featured, true)).orderBy(desc(posts.createdAt)).limit(3);
}

export async function getPostsByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(posts).where(eq(posts.categoryId, categoryId)).orderBy(desc(posts.createdAt));
}

export async function getPostById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Post Categories ============

export async function getAllPostCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(postCategories);
}

export async function getPostCategoryBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(postCategories).where(eq(postCategories.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ Stories ============

export async function getAllStories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(stories).orderBy(desc(stories.createdAt));
}

export async function getFeaturedStories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(stories).where(eq(stories.featured, true)).orderBy(desc(stories.createdAt)).limit(6);
}

export async function getStoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(stories).where(eq(stories.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ FAQs ============

export async function getAllFAQs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(faqs).orderBy(faqs.order, faqs.id);
}

export async function getFAQsByCategory(category: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(faqs).where(eq(faqs.category, category)).orderBy(faqs.order, faqs.id);
}

// ============ Registrations ============

export async function createRegistration(data: InsertRegistration) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(registrations).values(data);
  // 取得新建立的報名記錄 ID
  const insertId = Number(result[0].insertId);
  // 回傳完整的報名記錄
  const [registration] = await db.select().from(registrations).where(eq(registrations.id, insertId));
  return registration;
}

export async function getAllRegistrations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(registrations).orderBy(desc(registrations.createdAt));
}

// ============ Hero Slides ============

export async function getActiveHeroSlides() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(heroSlides).where(eq(heroSlides.active, true)).orderBy(asc(heroSlides.order));
}

export async function incrementHeroSlideViews(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(heroSlides).set({ views: sql`${heroSlides.views} + 1` }).where(eq(heroSlides.id, id));
}

export async function incrementHeroSlideClicks(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(heroSlides).set({ clicks: sql`${heroSlides.clicks} + 1` }).where(eq(heroSlides.id, id));
}

// ============ Page Views Statistics ============

/**
 * 記錄頁面瀏覽
 */
export async function recordPageView(data: InsertPageView) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot record page view: database not available");
    return;
  }

  try {
    await db.insert(pageViews).values(data);
  } catch (error) {
    console.error("[Database] Failed to record page view:", error);
  }
}

/**
 * 獲取總瀏覽數
 */
export async function getTotalPageViews() {
  const db = await getDb();
  if (!db) return 0;

  try {
    const result = await db.select({ count: count() }).from(pageViews);
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to get total page views:", error);
    return 0;
  }
}

/**
 * Get post view statistics
 */
export async function getPostViewStats(postId: number) {
  const db = await getDb();
  if (!db) return { views: 0, uniqueVisitors: 0 };

  const views = await db
    .select({ count: sql<number>`count(*)` })
    .from(pageViews)
    .where(eq(pageViews.path, `/posts/${postId}`));

  const uniqueVisitors = await db
    .select({ count: sql<number>`count(distinct ${pageViews.ipAddress})` })
    .from(pageViews)
    .where(eq(pageViews.path, `/posts/${postId}`));

  return {
    views: views[0]?.count || 0,
    uniqueVisitors: uniqueVisitors[0]?.count || 0,
  };
}

/**
 * Get course view statistics
 */
export async function getCourseViewStats(courseId: number) {
  const db = await getDb();
  if (!db) return { views: 0, uniqueVisitors: 0 };

  const views = await db
    .select({ count: sql<number>`count(*)` })
    .from(pageViews)
    .where(eq(pageViews.path, `/courses/${courseId}`));

  const uniqueVisitors = await db
    .select({ count: sql<number>`count(distinct ${pageViews.ipAddress})` })
    .from(pageViews)
    .where(eq(pageViews.path, `/courses/${courseId}`));

  return {
    views: views[0]?.count || 0,
    uniqueVisitors: uniqueVisitors[0]?.count || 0,
  };
}

/**
 * Get trip view statistics
 */
export async function getTripViewStats(tripId: number) {
  const db = await getDb();
  if (!db) return { views: 0, uniqueVisitors: 0 };

  const views = await db
    .select({ count: sql<number>`count(*)` })
    .from(pageViews)
    .where(eq(pageViews.path, `/trips/${tripId}`));

  const uniqueVisitors = await db
    .select({ count: sql<number>`count(distinct ${pageViews.ipAddress})` })
    .from(pageViews)
    .where(eq(pageViews.path, `/trips/${tripId}`));

  return {
    views: views[0]?.count || 0,
    uniqueVisitors: uniqueVisitors[0]?.count || 0,
  };
}

export async function getPageViewStats() {
  const db = await getDb();
  if (!db) return 0;

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const result = await db
      .select({ count: count() })
      .from(pageViews)
      .where(gte(pageViews.viewedAt, today));
    
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to get today page views:", error);
    return 0;
  }
}

/**
 * 獲取獨立訪客數(根據 IP 位址)
 */
export async function getUniqueVisitors() {
  const db = await getDb();
  if (!db) return 0;

  try {
    const result = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${pageViews.ipAddress})` })
      .from(pageViews);
    
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to get unique visitors:", error);
    return 0;
  }
}

/**
 * 獲取熱門頁面(前 10 名)
 */
export async function getTopPages(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db
      .select({
        path: pageViews.path,
        views: count(),
      })
      .from(pageViews)
      .groupBy(pageViews.path)
      .orderBy(sql`COUNT(*) DESC`)
      .limit(limit);
    
    return result;
  } catch (error) {
    console.error("[Database] Failed to get top pages:", error);
    return [];
  }
}

