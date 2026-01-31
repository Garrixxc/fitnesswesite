import { prisma } from './src/lib/prisma';

async function testConnection() {
    try {
        console.log('🔍 Testing database connection...');

        // Test connection
        await prisma.$connect();
        console.log('✅ Database connected successfully!');

        // Get counts
        const userCount = await prisma.user.count();
        const eventCount = await prisma.event.count();
        const regCount = await prisma.registration.count();

        console.log('\n📊 Current database stats:');
        console.log(`   Users: ${userCount}`);
        console.log(`   Events: ${eventCount}`);
        console.log(`   Registrations: ${regCount}`);
        console.log(`   Total rows: ${userCount + eventCount + regCount}`);

        // Supabase free tier limits:
        // - 500 MB database size
        // - 2 GB bandwidth/month
        // - 50,000 monthly active users
        // - Unlimited API requests

        console.log('\n💡 Supabase Free Tier Limits:');
        console.log('   - 500 MB database size');
        console.log('   - 2 GB bandwidth/month');
        console.log('   - Database pauses after 1 week of inactivity');

        await prisma.$disconnect();
    } catch (error) {
        console.error('❌ Database connection failed:', error);
        console.log('\n🔧 Troubleshooting:');
        console.log('   1. Check if your Supabase project is paused (go to dashboard)');
        console.log('   2. Verify DATABASE_URL is correct');
        console.log('   3. Check if you hit the free tier limit');
        process.exit(1);
    }
}

testConnection();
