import { storagePut } from '../server/storage.js';
import { getDb } from '../server/db.js';
import * as schema from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';
import { readFileSync, readdirSync } from 'fs';
import { basename } from 'path';

async function uploadAndUpdateImages() {
  console.log('開始上傳圖片並更新資料庫 URL...\n');
  
  const db = await getDb();
  if (!db) {
    console.error('❌ 無法連接資料庫');
    process.exit(1);
  }
  
  const imagesDir = '/home/ubuntu/neil_freediving_backup/s3_images/files';
  const files = readdirSync(imagesDir);
  
  // 建立檔名到新 URL 的對應表
  const urlMapping = {};
  
  console.log(`找到 ${files.length} 個圖片檔案\n`);
  
  for (const file of files) {
    try {
      const filePath = `${imagesDir}/${file}`;
      const buffer = readFileSync(filePath);
      
      // 判斷 MIME type
      let mimeType = 'image/jpeg';
      if (file.endsWith('.png')) mimeType = 'image/png';
      if (file.endsWith('.webp')) mimeType = 'image/webp';
      if (file.endsWith('.gif')) mimeType = 'image/gif';
      if (file.endsWith('.JPG') || file.endsWith('.jpg')) mimeType = 'image/jpeg';
      
      // 上傳到 S3
      const { url } = await storagePut(`neil-freediving/images/${file}`, buffer, mimeType);
      console.log(`✓ 上傳: ${file} -> ${url.substring(0, 60)}...`);
      
      // 記錄 URL 對應
      urlMapping[file] = url;
      
    } catch (error) {
      console.error(`✗ 上傳失敗: ${file}`, error.message);
    }
  }
  
  console.log('\n開始更新資料庫中的圖片 URL...\n');
  
  // 更新 courses 表格
  const courses = await db.select().from(schema.courses);
  for (const course of courses) {
    if (course.coverImage) {
      const filename = basename(course.coverImage);
      if (urlMapping[filename]) {
        await db.update(schema.courses)
          .set({ coverImage: urlMapping[filename] })
          .where(eq(schema.courses.id, course.id));
        console.log(`✓ 更新 course ${course.id} (${course.title}) 的圖片 URL`);
      }
    }
  }
  
  // 更新 trips 表格
  const trips = await db.select().from(schema.trips);
  for (const trip of trips) {
    if (trip.coverImage) {
      const filename = basename(trip.coverImage);
      if (urlMapping[filename]) {
        await db.update(schema.trips)
          .set({ coverImage: urlMapping[filename] })
          .where(eq(schema.trips.id, trip.id));
        console.log(`✓ 更新 trip ${trip.id} (${trip.title}) 的圖片 URL`);
      }
    }
  }
  
  // 更新 posts 表格
  const posts = await db.select().from(schema.posts);
  for (const post of posts) {
    if (post.coverImage) {
      const filename = basename(post.coverImage);
      if (urlMapping[filename]) {
        await db.update(schema.posts)
          .set({ coverImage: urlMapping[filename] })
          .where(eq(schema.posts.id, post.id));
        console.log(`✓ 更新 post ${post.id} (${post.title}) 的圖片 URL`);
      }
    }
  }
  
  // 更新 stories 表格
  const stories = await db.select().from(schema.stories);
  for (const story of stories) {
    if (story.photo) {
      const filename = basename(story.photo);
      if (urlMapping[filename]) {
        await db.update(schema.stories)
          .set({ photo: urlMapping[filename] })
          .where(eq(schema.stories.id, story.id));
        console.log(`✓ 更新 story ${story.id} (${story.studentName}) 的圖片 URL`);
      }
    }
  }
  
  // 更新 heroSlides 表格
  const heroSlides = await db.select().from(schema.heroSlides);
  for (const slide of heroSlides) {
    if (slide.image) {
      const filename = basename(slide.image);
      if (urlMapping[filename]) {
        await db.update(schema.heroSlides)
          .set({ image: urlMapping[filename] })
          .where(eq(schema.heroSlides.id, slide.id));
        console.log(`✓ 更新 heroSlide ${slide.id} (${slide.title}) 的圖片 URL`);
      }
    }
  }
  
  // 更新 media 表格
  const media = await db.select().from(schema.media);
  for (const mediaItem of media) {
    if (mediaItem.url) {
      const filename = basename(mediaItem.url);
      if (urlMapping[filename]) {
        await db.update(schema.media)
          .set({ url: urlMapping[filename] })
          .where(eq(schema.media.id, mediaItem.id));
        console.log(`✓ 更新 media ${mediaItem.id} (${mediaItem.fileName}) 的圖片 URL`);
      }
    }
  }
  
  console.log('\n✅ 圖片上傳和 URL 更新完成！');
  console.log(`\n總共處理 ${Object.keys(urlMapping).length} 個圖片檔案`);
  
  process.exit(0);
}

uploadAndUpdateImages();
