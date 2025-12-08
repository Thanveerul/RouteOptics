require('dotenv').config();

console.log('🔍 Neon Connection Diagnostic\n');
console.log('Environment Variables:');
console.log('=====================');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? `${process.env.DB_PASSWORD.substring(0, 10)}...` : 'NOT SET');
console.log('DB_SSL_MODE:', process.env.DB_SSL_MODE);
console.log('\nExpected Values:');
console.log('================');
console.log('DB_HOST: npg-izv1tprf0mop-old-truth-a8h8dshb-pooler.eastus2.azure.neon.tech');
console.log('DB_PORT: 5432');
console.log('DB_NAME: neondb');
console.log('DB_USER: neondb_owner');
console.log('DB_PASSWORD: npg_IiTgB5...');
console.log('DB_SSL_MODE: require');

console.log('\n📝 Recommendations:');
if (!process.env.DB_PASSWORD || !process.env.DB_PASSWORD.startsWith('npg_IiTgB5')) {
    console.log('❌ Password mismatch! Please update .env file with:');
    console.log('   DB_PASSWORD=npg_IiTgB54lvEdH');
} else {
    console.log('✅ Password looks correct');
}

if (process.env.DB_HOST !== 'npg-izv1tprf0mop-old-truth-a8h8dshb-pooler.eastus2.azure.neon.tech') {
    console.log('❌ Host mismatch!');
} else {
    console.log('✅ Host is correct');
}

console.log('\n💡 If all values are correct but connection still fails:');
console.log('1. Check Neon dashboard for correct password');
console.log('2. Verify project is active in Neon');
console.log('3. Check if IP is whitelisted (if applicable)');
