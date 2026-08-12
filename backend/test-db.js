const pool = require("./config/db");

async function testDatabase() {
  try {
    const result = await pool.query("SELECT NOW()");

    console.log("================================");
    console.log("PostgreSQL connection successful!");
    console.log("Database time:", result.rows[0].now);
    console.log("================================");

    await pool.end();
  } catch (error) {
    console.error("PostgreSQL connection failed:");
    console.error(error.message);
  }
}

testDatabase();