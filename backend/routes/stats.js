const express = require('express');
const router = express.Router();
const Disaster = require('../models/Disaster');
const Alert = require('../models/Alert');

// GET /api/stats/overview - Dashboard overview statistics
router.get('/overview', async (req, res) => {
  try {
    const [
      totalDisasters,
      activeDisasters,
      monitoringDisasters,
      resolvedDisasters,
      criticalAlerts,
      unreadAlerts,
      categoryBreakdown,
      severityBreakdown,
      sourceBreakdown,
      totalAffected,
      recentDisasters,
      dailyTrend
    ] = await Promise.all([
      Disaster.countDocuments(),
      Disaster.countDocuments({ status: 'active' }),
      Disaster.countDocuments({ status: 'monitoring' }),
      Disaster.countDocuments({ status: 'resolved' }),
      // Count all unread alerts as the 'critical alerts' metric
      Alert.countDocuments({ isRead: false }),
      Alert.countDocuments({ isRead: false }),
      Disaster.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, affected: { $sum: '$affectedCount' } } },
        { $sort: { count: -1 } }
      ]),
      Disaster.aggregate([
        { $group: { _id: '$severity', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Disaster.aggregate([
        { $group: { _id: '$sourceType', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Disaster.aggregate([
        { $group: { _id: null, total: { $sum: '$affectedCount' } } }
      ]),
      Disaster.find().sort({ reportedAt: -1 }),
      Disaster.aggregate([
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$reportedAt' }
            },
            count: { $sum: 1 },
            avgSeverity: { $avg: '$severity' }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 30 }
      ])
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalDisasters,
          activeDisasters,
          monitoringDisasters,
          resolvedDisasters,
          criticalAlerts,
          unreadAlerts,
          totalAffected: totalAffected[0]?.total || 0,
          dataSources: 4
        },
        categoryBreakdown,
        severityBreakdown,
        sourceBreakdown,
        recentDisasters,
        dailyTrend
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
