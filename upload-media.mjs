import { storagePut } from "./server/storage.ts";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function uploadImages() {
  const mediaDir = "/home/ubuntu/upload/neil_freediving_full_backup/media";
  const categories = ["hero_slides", "courses", "trips", "stories", "uploads", "logo"];

  const uploadedFiles = [];

  for (const category of categories) {
    const dir = path.join(mediaDir, category);
    if (!fs.existsSync(dir)) {
      console.log(`⚠️  目錄不存在: ${category}`);
      continue;
    }

    const files = fs.readdirSync(dir);
    console.log(`\n📁 處理目錄: ${category} (${files.length} 個檔案)`);

    for (const file of files) {
      const filePath = path.join(dir, file);
      
      // 跳過目錄
      if (fs.statSync(filePath).isDirectory()) continue;

      try {
        const buffer = fs.readFileSync(filePath);
        const ext = path.extname(file).toLowerCase();
        
        let mimeType = "image/jpeg";
        if (ext === ".webp") mimeType = "image/webp";
        else if (ext === ".png") mimeType = "image/png";
        else if (ext === ".jpg" || ext === ".jpeg") mimeType = "image/jpeg";

        // 使用隨機後綴避免檔名衝突
        const randomSuffix = Math.random().toString(36).substring(2, 8);
        const fileKey = `${category}/${path.parse(file).name}-${randomSuffix}${ext}`;

        const { url } = await storagePut(fileKey, buffer, mimeType);
        
        uploadedFiles.push({
          category,
          originalFile: file,
          fileKey,
          url,
          mimeType,
          size: buffer.length
        });

        console.log(`  ✓ ${file} → ${url}`);
      } catch (error) {
        console.error(`  ✗ 上傳失敗: ${file}`, error.message);
      }
    }
  }

  // 儲存上傳記錄
  const recordPath = path.join(__dirname, "uploaded-media-record.json");
  fs.writeFileSync(recordPath, JSON.stringify(uploadedFiles, null, 2));
  console.log(`\n✅ 圖片上傳完成！共 ${uploadedFiles.length} 個檔案`);
  console.log(`📝 上傳記錄已儲存至: ${recordPath}`);
  
  return uploadedFiles;
}

uploadImages().catch(console.error);
