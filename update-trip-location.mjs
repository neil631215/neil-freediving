import mysql from "mysql2/promise";
import "dotenv/config";

const DATABASE_URL = process.env.DATABASE_URL;

async function updateTripLocation() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  // 綠島的經緯度座標
  const greenIslandLat = "22.6587";
  const greenIslandLng = "121.4693";
  
  await connection.execute(
    "UPDATE trips SET latitude = ?, longitude = ? WHERE slug = ?",
    [greenIslandLat, greenIslandLng, "green-island-freediving-trip"]
  );
  
  console.log("✓ 已更新綠島潛旅的地理位置座標");
  
  await connection.end();
}

updateTripLocation().catch(console.error);
