import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { posts } from '../drizzle/schema.ts';
import fs from 'fs';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

const content = fs.readFileSync('/home/ubuntu/neil_freediving_restored/blog_freediving_beginners_guide.md', 'utf-8');

const newPost = {
  title: '自由潛水新手完全指南：從零開始的海洋探索之旅',
  slug: 'freediving-beginners-complete-guide',
  excerpt: '想像一下，只靠一口氣，你就能潛入湛藍的海洋深處，與海龜並游、穿梭在珊瑚礁之間。這篇完整指南將為你解答所有疑問，從基礎知識、裝備選購、課程選擇到安全守則，帶你踏上自由潛水的奇妙旅程。',
  content: content,
  coverImage: null,
  author: 'Neil Freediving 教練團隊',
  category: '自由潛水教學',
  tags: JSON.stringify(['自由潛水', '新手指南', '入門教學', '課程介紹', '裝備指南', '安全守則']),
  status: 'published',
  publishedAt: new Date(),
  viewCount: 0,
  featured: true
};

try {
  await db.insert(posts).values(newPost);
  console.log('✅ 文章已成功新增到資料庫');
  console.log('標題:', newPost.title);
  console.log('Slug:', newPost.slug);
  console.log('分類:', newPost.category);
} catch (error) {
  console.error('❌ 新增文章失敗:', error);
}

await connection.end();
