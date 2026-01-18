const {defineConfig} = require('@prisma/cli');

module.exports = defineConfig({
  datasourceUrl: process.env.DATABASE_URL,
});