const cron = require('node-cron');
const { fetchAllSocialData } = require('./socialMediaFetcher');
const { fetchAllRealData } = require('./disasterFetcher');

// Run every 6 hours to fetch real and social media disaster data
const startDisasterFetcher = async () => {
  console.log('⏰ Disaster data fetcher scheduled: Every 6 hours');

  // Run immediately on startup and AWAIT so DB is populated before server responds
  console.log('🚀 Starting initial data fetch...\n');
  try {
    await fetchAllRealData();     // Fetch real data from USGS, NASA (no API key needed)
    await fetchAllSocialData();   // Fetch social media and news data
    console.log('✅ Initial data load complete — server ready to serve data\n');
  } catch (err) {
    console.error('⚠️  Initial data fetch error (server will still start):', err.message);
  }

  // Then run every 6 hours (0 */6 * * *)
  cron.schedule('0 */6 * * *', async () => {
    console.log('\n🔄 Running scheduled disaster data fetch...');
    await fetchAllRealData();
    await fetchAllSocialData();
  });
};

module.exports = { startDisasterFetcher };
