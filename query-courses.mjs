import mysql from "mysql2/promise";
import "dotenv/config";

async function queryCourses() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  const [rows] = await connection.execute(
    "SELECT id, title, featured FROM courses ORDER BY id"
  );
  
  console.log("=== All Courses ===");
  rows.forEach(row => {
    console.log(`ID: ${row.id}, Featured: ${row.featured}, Title: ${row.title}`);
  });
  
  await connection.end();
}

queryCourses().catch(console.error);
