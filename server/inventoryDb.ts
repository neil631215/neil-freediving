import { eq, sql } from "drizzle-orm";
import { courses, schedules, trips } from "../drizzle/schema";
import { getDb } from "./db";

/**
 * 檢查課程梯次庫存
 */
export async function checkScheduleAvailability(scheduleId: number, requestedCount: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(schedules)
    .where(eq(schedules.id, scheduleId))
    .limit(1);

  if (result.length === 0) {
    return { available: false, reason: "Schedule not found" };
  }

  const schedule = result[0];
  const availableSlots = schedule.maxStudents - schedule.currentStudents;

  if (schedule.status === "full") {
    return { available: false, reason: "Course is full", availableSlots: 0 };
  }

  if (availableSlots < requestedCount) {
    return {
      available: false,
      reason: `Only ${availableSlots} slots available`,
      availableSlots,
    };
  }

  return { available: true, availableSlots };
}

/**
 * 檢查潛旅庫存
 */
export async function checkTripAvailability(tripId: number, requestedCount: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(trips)
    .where(eq(trips.id, tripId))
    .limit(1);

  if (result.length === 0) {
    return { available: false, reason: "Trip not found" };
  }

  const trip = result[0];
  const availableSlots = trip.maxParticipants - trip.currentParticipants;

  if (trip.status === "full") {
    return { available: false, reason: "Trip is full", availableSlots: 0 };
  }

  if (availableSlots < requestedCount) {
    return {
      available: false,
      reason: `Only ${availableSlots} slots available`,
      availableSlots,
    };
  }

  return { available: true, availableSlots };
}

/**
 * 更新課程梯次庫存（報名時調用）
 */
export async function updateScheduleInventory(scheduleId: number, count: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // 使用事務確保數據一致性
  await db
    .update(schedules)
    .set({
      currentStudents: sql`${schedules.currentStudents} + ${count}`,
      status: sql`CASE 
        WHEN ${schedules.currentStudents} + ${count} >= ${schedules.maxStudents} THEN 'full'
        ELSE 'available'
      END`,
    })
    .where(eq(schedules.id, scheduleId));

  return { success: true };
}

/**
 * 更新潛旅庫存（報名時調用）
 */
export async function updateTripInventory(tripId: number, count: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(trips)
    .set({
      currentParticipants: sql`${trips.currentParticipants} + ${count}`,
      status: sql`CASE 
        WHEN ${trips.currentParticipants} + ${count} >= ${trips.maxParticipants} THEN 'full'
        ELSE 'available'
      END`,
    })
    .where(eq(trips.id, tripId));

  return { success: true };
}

/**
 * 取消報名時恢復庫存
 */
export async function restoreScheduleInventory(scheduleId: number, count: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(schedules)
    .set({
      currentStudents: sql`GREATEST(0, ${schedules.currentStudents} - ${count})`,
      status: "available",
    })
    .where(eq(schedules.id, scheduleId));

  return { success: true };
}

/**
 * 取消報名時恢復潛旅庫存
 */
export async function restoreTripInventory(tripId: number, count: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(trips)
    .set({
      currentParticipants: sql`GREATEST(0, ${trips.currentParticipants} - ${count})`,
      status: "available",
    })
    .where(eq(trips.id, tripId));

  return { success: true };
}
