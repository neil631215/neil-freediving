import { eq, desc, like, and, sql } from "drizzle-orm";
import { media, InsertMedia } from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Get all media items with optional filters
 */
export async function getAllMedia(filters?: {
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(media);

  const conditions = [];
  if (filters?.category) {
    conditions.push(eq(media.category, filters.category));
  }
  if (filters?.search) {
    conditions.push(
      sql`(${media.fileName} LIKE ${`%${filters.search}%`} OR ${media.altText} LIKE ${`%${filters.search}%`} OR ${media.tags} LIKE ${`%${filters.search}%`})`
    );
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  query = query.orderBy(desc(media.createdAt)) as any;

  if (filters?.limit) {
    query = query.limit(filters.limit) as any;
  }
  if (filters?.offset) {
    query = query.offset(filters.offset) as any;
  }

  return await query;
}

/**
 * Get media by ID
 */
export async function getMediaById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(media).where(eq(media.id, id)).limit(1);
  return result[0];
}

/**
 * Create new media item
 */
export async function createMedia(data: InsertMedia) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(media).values(data);
  return result;
}

/**
 * Update media item
 */
export async function updateMedia(id: number, data: Partial<InsertMedia>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(media).set(data).where(eq(media.id, id));
  return { success: true };
}

/**
 * Delete media item
 */
export async function deleteMedia(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(media).where(eq(media.id, id));
  return { success: true };
}

/**
 * Get media categories (distinct values)
 */
export async function getMediaCategories() {
  const db = await getDb();
  if (!db) return [];

  const result = await db
    .selectDistinct({ category: media.category })
    .from(media)
    .where(sql`${media.category} IS NOT NULL`);

  return result.map((r) => r.category).filter(Boolean);
}
