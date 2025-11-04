import pkg from "pg";
const { Pool } = pkg;

let pool;

export const connectDB = async () => {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    // test connection
    await pool.query("SELECT NOW()");
    console.log("Postgres connected");

    // create tables if they don't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        password TEXT NOT NULL,
        profile_pic TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        text TEXT,
        image TEXT,
        created_at TIMESTAMP DEFAULT now(),
        updated_at TIMESTAMP DEFAULT now()
      );
    `);
  } catch (error) {
    console.log("Postgres connection error:", error.message || error);
  }
};

export const getPool = () => pool;

export const query = async (text, params) => {
  if (!pool) throw new Error("Postgres pool not initialized. Call connectDB first.");
  return pool.query(text, params);
};
