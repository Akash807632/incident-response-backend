const { PrismaClient } = require('@prisma/client');  // ✅ PascalCase P+C
const prisma = new PrismaClient();                   // ✅ PrismaClient

prisma.$connect();  // Test connection
module.exports = prisma;
