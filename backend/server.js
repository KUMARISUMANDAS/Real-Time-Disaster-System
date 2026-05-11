const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectDB = require('./config/db');
const disasterRoutes = require('./routes/disasters');
const alertRoutes = require('./routes/alerts');
const statsRoutes = require('./routes/stats');
const { startDisasterFetcher } = require('./services/cronJobs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/disasters', disasterRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ----------------------------------------------------------------
// Async startup: connect DB → fetch real data → then listen
// No need to run 'npm run seed' — real data loads automatically.
// ----------------------------------------------------------------
const init = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    // 2. Pull real-time data from USGS + NASA (awaited, so DB is
    //    populated BEFORE the server starts accepting requests)
    console.log('🌍 Loading real-time disaster data before starting server...');
    await startDisasterFetcher();

    // 3. Start listening
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error('🚨 Failed to start server:', err.message);
    process.exit(1);
  }
};

init();

