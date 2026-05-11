const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const Disaster = require('../models/Disaster');
const Alert = require('../models/Alert');

const clearDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Delete all disasters and alerts
    await Disaster.deleteMany({});
    await Alert.deleteMany({});
    
    console.log('🗑️  Cleared all disasters and alerts');
    console.log('✨ Database is now empty - ready for real data only!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error.message);
    process.exit(1);
  }
};

clearDatabase();
