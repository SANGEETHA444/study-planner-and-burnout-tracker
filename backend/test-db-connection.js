require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

async function testConnection() {
  console.log('Testing database connection...');
  console.log('DATABASE_URL:', process.env.DATABASE_URL);
  
  const prisma = new PrismaClient();
  
  try {
    // Test basic connection
    await prisma.$connect();
    console.log('Database connection successful!');
    
    // Test if we can query the database
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log('PostgreSQL version:', result[0].version);
    
    // Check if tables exist
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    console.log('Existing tables:', tables.map(t => t.table_name));
    
    await prisma.$disconnect();
    console.log('Connection test completed successfully!');
    
  } catch (error) {
    console.error('Database connection error:', error.message);
    console.error('Full error:', error);
    await prisma.$disconnect();
  }
}

testConnection();
