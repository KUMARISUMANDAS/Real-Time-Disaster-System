const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const Disaster = require('../models/Disaster');
const { fetchAllRealData } = require('../services/disasterFetcher');

const testFetcher = async () => {
  try {
    console.log('🧪 Testing Real Data Fetcher...\n');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Check initial count
    const initialCount = await Disaster.countDocuments({});
    console.log(`📊 Initial disaster count: ${initialCount}\n`);

    // Run fetcher
    console.log('🚀 Running fetcher...\n');
    await fetchAllRealData();

    // Check final count
    const finalCount = await Disaster.countDocuments({});
    console.log(`\n📊 Final disaster count: ${finalCount}`);
    console.log(`✨ Added ${finalCount - initialCount} new disasters\n`);

    // Show first few disasters
    const disasters = await Disaster.find().limit(5);
    console.log('📋 Sample data:');
    disasters.forEach(d => {
      console.log(`  - ${d.title} (${d.source})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

testFetcher();
