const { Pool } = require("pg");

const pool = new Pool({
  ...(process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT || 5432),
      }),
  connectionTimeoutMillis: process.env.DATABASE_URL ? 15000 : 5000,
  statement_timeout: 10000,
});

pool.on("error", (error) => console.error("PostgreSQL pool error", error.code || error.name));

module.exports = pool;
