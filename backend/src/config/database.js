
const prisma = require("./prisma");

async function connectDatabase() {
  try {
    await prisma.$connect();
    console.log("PostgreSQL database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

module.exports = connectDatabase;
