require('dotenv').config();
const { Client } = require('pg');

async function testNeonConnection() {
    console.log('🔌 Testing Direct Neon Connection...\n');

    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl: {
            rejectUnauthorized: false
        }
    });

    try {
        console.log('Connecting to Neon...');
        await client.connect();
        console.log('✅ Connected successfully!\n');

        // Test query
        const result = await client.query('SELECT version()');
        console.log('PostgreSQL Version:');
        console.log(result.rows[0].version);

        // List tables
        const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

        console.log('\n📋 Existing Tables:');
        if (tables.rows.length === 0) {
            console.log('   (No tables yet - will be created on first server start)');
        } else {
            tables.rows.forEach(row => {
                console.log(`   - ${row.table_name}`);
            });
        }

        await client.end();
        console.log('\n✅ Connection test PASSED!');
        console.log('\n🎉 Neon database is ready!');
        console.log('\nNext step: Start the server to auto-create tables');
        console.log('   npm run dev');

    } catch (error) {
        console.error('\n❌ Connection test FAILED!');
        console.error('\nError Details:');
        console.error('Message:', error.message);
        console.error('Code:', error.code);

        if (error.code === '28P01') {
            console.error('\n🔑 Authentication Error - Possible causes:');
            console.error('1. Password is incorrect');
            console.error('2. User does not exist');
            console.error('3. Database name is wrong');
            console.error('\n💡 Solution:');
            console.error('Go to Neon Console → Connect → Copy the connection string');
            console.error('Extract the password (part between : and @)');
        } else if (error.code === 'ENOTFOUND') {
            console.error('\n🌐 Host not found - Check hostname');
        } else {
            console.error('\nFull error:', error);
        }
    }
}

testNeonConnection();
