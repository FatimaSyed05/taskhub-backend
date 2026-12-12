const { Pool } = require('pg');
require('dotenv').config(); // .env file ko load karne ke liye zaroori

// Cloud database (Neon.tech) ke liye SSL configuration
// Agar aap local chal rahe hain toh SSL false rahega, cloud par true ho jayega
const isCloud = process.env.DB_HOST && process.env.DB_HOST !== 'localhost';
const sslConfig = process.env.DATABASE_URL || isCloud 
  ? { rejectUnauthorized: false } 
  : false;

const pool = new Pool({
  // Option 1: Agar aapne .env mein DATABASE_URL dali hai (Neon.tech style)
  connectionString: process.env.DATABASE_URL,
  
  // Option 2: Individual variables (Assignment requirement ke mutabiq)
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'taskhub',
  
  // SSL config add karna
  ssl: sslConfig
});

pool.on('connect', () => {
  console.log('✅ Successfully connected to PostgreSQL!');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
});

module.exports = pool;