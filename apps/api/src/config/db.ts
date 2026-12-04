import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Hum 5433 port use kar rahe hain kyunki Docker wala DB wahan chal raha hai
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://peoplecore:change_me@localhost:5433/peoplecore_dev',
});

pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL Database');
});

pool.on('error', (err) => {
  console.error('❌ Database connection error', err);
  process.exit(-1);
});

export default pool;