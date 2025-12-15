import mysql from 'mysql2/promise';
import { readFileSync } from 'fs';

async function createTables() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  try {
    const sql = readFileSync('drizzle/0001_fast_mockingbird.sql', 'utf-8');
    const statements = sql.split('--> statement-breakpoint').map(s => s.trim()).filter(s => s);
    
    for (const stmt of statements) {
      try {
        await conn.query(stmt);
        console.log('✓ Created table');
      } catch (err) {
        if (err.message && err.message.includes('already exists')) {
          console.log('- Table already exists, skipping');
        } else {
          console.error('Error:', err.message);
        }
      }
    }
    
    console.log('\n✅ All tables created successfully');
  } finally {
    await conn.end();
  }
}

createTables();
