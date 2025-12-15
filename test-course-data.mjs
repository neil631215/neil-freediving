import mysql from "mysql2/promise";
import "dotenv/config";

async function testCourse() {
  const connection = await mysql.createConnection(process.env.DATABASE_URL);
  
  const [rows] = await connection.execute(
    "SELECT * FROM courses WHERE id = 1"
  );
  
  if (rows.length > 0) {
    const course = rows[0];
    console.log("=== Course Data ===");
    console.log("ID:", course.id);
    console.log("Title:", course.title);
    console.log("Includes field:", course.includes);
    console.log("Includes type:", typeof course.includes);
    console.log("Includes value:", JSON.stringify(course.includes));
  }
  
  await connection.end();
}

testCourse().catch(console.error);
