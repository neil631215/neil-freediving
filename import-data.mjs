import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import "dotenv/config";

const DATABASE_URL = process.env.DATABASE_URL;
const backupDir = "/home/ubuntu/upload/neil_freediving_full_backup/database";

// 讀取上傳記錄以更新圖片 URL
const uploadedMediaPath = "/home/ubuntu/neil_freediving/uploaded-media-record.json";
const uploadedMedia = JSON.parse(fs.readFileSync(uploadedMediaPath, "utf8"));

// 建立舊 URL 到新 URL 的對應表
const urlMapping = {};
uploadedMedia.forEach((item) => {
  urlMapping[item.originalFile] = item.url;
});

async function importData() {
  const connection = await mysql.createConnection(DATABASE_URL);

  // 匯入順序很重要，需要先匯入被參照的表
  const tables = [
    "users",
    "courses",
    "trips",
    "posts",
    "stories",
    "faqs",
    "hero_slides",
    "media",
  ];

  for (const table of tables) {
    const filePath = path.join(backupDir, `${table}.json`);
    if (!fs.existsSync(filePath)) {
      console.log(`⚠️  檔案不存在: ${table}.json`);
      continue;
    }

    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (data.length === 0) {
      console.log(`⚠️  ${table}: 無資料`);
      continue;
    }

    let imported = 0;
    let skipped = 0;

    for (const row of data) {
      // 更新圖片 URL
      if (table === "hero_slides" && row.image) {
        const filename = path.basename(row.image);
        if (urlMapping[filename]) {
          row.image = urlMapping[filename];
        }
      }

      if (table === "courses" && row.coverImage) {
        const filename = path.basename(row.coverImage);
        if (urlMapping[filename]) {
          row.coverImage = urlMapping[filename];
        }
      }

      if (table === "trips" && row.coverImage) {
        const filename = path.basename(row.coverImage);
        if (urlMapping[filename]) {
          row.coverImage = urlMapping[filename];
        }
      }

      if (table === "stories" && row.photo) {
        const filename = path.basename(row.photo);
        if (urlMapping[filename]) {
          row.photo = urlMapping[filename];
        }
      }

      if (table === "media" && row.url) {
        const filename = row.fileName;
        if (urlMapping[filename]) {
          row.url = urlMapping[filename];
          row.fileKey = uploadedMedia.find((m) => m.originalFile === filename)?.fileKey || row.fileKey;
        }
      }

      const columns = Object.keys(row);
      const values = Object.values(row);
      const placeholders = columns.map(() => "?").join(", ");

      // 為欄位名稱加上反引號以避免保留字衝突
      const quotedColumns = columns.map(col => `\`${col}\``).join(", ");
      const sql = `INSERT INTO ${table} (${quotedColumns}) VALUES (${placeholders})`;

      try {
        await connection.execute(sql, values);
        imported++;
      } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
          skipped++;
        } else {
          console.error(`  ✗ ${table} 匯入錯誤:`, error.message);
        }
      }
    }

    console.log(`✓ ${table}: ${imported} 筆匯入, ${skipped} 筆跳過`);
  }

  await connection.end();
  console.log("\n✅ 資料匯入完成！");
}

importData().catch(console.error);
