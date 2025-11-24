// backend/config/db.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

//  Cargar variables de entorno
dotenv.config();


const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function testConnection() {
  const [rows] = await pool.query('SELECT 1 AS result');
  return rows[0].result;
}

export default pool;
