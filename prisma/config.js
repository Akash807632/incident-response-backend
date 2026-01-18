const {defineConfig} = require('@prisma/internals');

module.exports = defineConfig({
  datasourceUrl: process.env.DATABASE_URL,
});