import { readFileSync } from 'fs';
import { getDb } from '../server/db.js';
import * as schema from '../drizzle/schema.js';

async function importData() {
  console.log('開始匯入備份資料...\n');
  
  const db = await getDb();
  if (!db) {
    console.error('❌ 無法連接資料庫');
    process.exit(1);
  }
  
  // 讀取備份資料
  const dataPath = '/home/ubuntu/neil_freediving_backup/database/data.json';
  const data = JSON.parse(readFileSync(dataPath, 'utf-8'));
  
  try {
    // 匯入 users
    console.log('匯入 users...');
    for (const user of data.users) {
      await db.insert(schema.users).values({
        ...user,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt),
        lastSignedIn: new Date(user.lastSignedIn)
      }).onDuplicateKeyUpdate({
        set: { 
          name: user.name, 
          email: user.email,
          role: user.role
        }
      });
    }
    console.log(`✓ 匯入 users: ${data.users.length} 筆\n`);
    
    // 匯入 courses
    console.log('匯入 courses...');
    for (const course of data.courses) {
      await db.insert(schema.courses).values({
        ...course,
        createdAt: new Date(course.createdAt),
        updatedAt: new Date(course.updatedAt),
        earlyBirdDeadline: course.earlyBirdDeadline ? new Date(course.earlyBirdDeadline) : null
      }).onDuplicateKeyUpdate({
        set: { title: course.title }
      });
    }
    console.log(`✓ 匯入 courses: ${data.courses.length} 筆\n`);
    
    // 匯入 schedules (如果有)
    if (data.schedules && data.schedules.length > 0) {
      console.log('匯入 schedules...');
      for (const schedule of data.schedules) {
        await db.insert(schema.schedules).values({
          ...schedule,
          startDate: new Date(schedule.startDate),
          endDate: schedule.endDate ? new Date(schedule.endDate) : null,
          createdAt: new Date(schedule.createdAt),
          updatedAt: new Date(schedule.updatedAt)
        }).onDuplicateKeyUpdate({
          set: { status: schedule.status, currentStudents: schedule.currentStudents }
        });
      }
      console.log(`✓ 匯入 schedules: ${data.schedules.length} 筆\n`);
    }
    
    // 匯入 trips
    if (data.trips && data.trips.length > 0) {
      console.log('匯入 trips...');
      for (const trip of data.trips) {
        await db.insert(schema.trips).values({
          ...trip,
          startDate: new Date(trip.startDate),
          endDate: new Date(trip.endDate),
          earlyBirdDeadline: trip.earlyBirdDeadline ? new Date(trip.earlyBirdDeadline) : null,
          createdAt: new Date(trip.createdAt),
          updatedAt: new Date(trip.updatedAt)
        }).onDuplicateKeyUpdate({
          set: { title: trip.title }
        });
      }
      console.log(`✓ 匯入 trips: ${data.trips.length} 筆\n`);
    }
    
    // 匯入 posts
    if (data.posts && data.posts.length > 0) {
      console.log('匯入 posts...');
      for (const post of data.posts) {
        await db.insert(schema.posts).values({
          ...post,
          createdAt: new Date(post.createdAt),
          updatedAt: new Date(post.updatedAt)
        }).onDuplicateKeyUpdate({
          set: { title: post.title }
        });
      }
      console.log(`✓ 匯入 posts: ${data.posts.length} 筆\n`);
    }
    
    // 匯入 stories
    if (data.stories && data.stories.length > 0) {
      console.log('匯入 stories...');
      for (const story of data.stories) {
        await db.insert(schema.stories).values({
          ...story,
          createdAt: new Date(story.createdAt),
          updatedAt: new Date(story.updatedAt)
        }).onDuplicateKeyUpdate({
          set: { title: story.title }
        });
      }
      console.log(`✓ 匯入 stories: ${data.stories.length} 筆\n`);
    }
    
    // 匯入 faqs
    if (data.faqs && data.faqs.length > 0) {
      console.log('匯入 faqs...');
      for (const faq of data.faqs) {
        await db.insert(schema.faqs).values({
          ...faq,
          createdAt: new Date(faq.createdAt),
          updatedAt: new Date(faq.updatedAt)
        }).onDuplicateKeyUpdate({
          set: { question: faq.question }
        });
      }
      console.log(`✓ 匯入 faqs: ${data.faqs.length} 筆\n`);
    }
    
    // 匯入 registrations
    if (data.registrations && data.registrations.length > 0) {
      console.log('匯入 registrations...');
      for (const registration of data.registrations) {
        await db.insert(schema.registrations).values({
          ...registration,
          createdAt: new Date(registration.createdAt)
        }).onDuplicateKeyUpdate({
          set: { name: registration.name }
        });
      }
      console.log(`✓ 匯入 registrations: ${data.registrations.length} 筆\n`);
    }
    
    // 匯入 heroSlides
    if (data.heroSlides && data.heroSlides.length > 0) {
      console.log('匯入 heroSlides...');
      for (const slide of data.heroSlides) {
        await db.insert(schema.heroSlides).values({
          ...slide,
          createdAt: new Date(slide.createdAt),
          updatedAt: new Date(slide.updatedAt)
        }).onDuplicateKeyUpdate({
          set: { title: slide.title }
        });
      }
      console.log(`✓ 匯入 heroSlides: ${data.heroSlides.length} 筆\n`);
    }
    
    // 匯入 media
    if (data.media && data.media.length > 0) {
      console.log('匯入 media...');
      for (const mediaItem of data.media) {
        await db.insert(schema.media).values({
          ...mediaItem,
          createdAt: new Date(mediaItem.createdAt),
          updatedAt: new Date(mediaItem.updatedAt)
        }).onDuplicateKeyUpdate({
          set: { fileName: mediaItem.fileName }
        });
      }
      console.log(`✓ 匯入 media: ${data.media.length} 筆\n`);
    }
    
    console.log('\n✅ 資料匯入完成！');
    
  } catch (error) {
    console.error('❌ 匯入失敗:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

importData();
