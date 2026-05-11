const express = require('express');
const router = express.Router();
const Disaster = require('../models/Disaster');

// GET /api/disasters - Get all disasters with filtering
router.get('/', async (req, res) => {
  try {
    const {
      category,
      severity,
      status,
      sourceType,
      search,
      sortBy = 'reportedAt',
      order = 'desc',
      page = 1,
      limit = 50
    } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (severity) filter.severity = parseInt(severity);
    if (status) filter.status = status;
    if (sourceType) filter.sourceType = sourceType;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.name': { $regex: search, $options: 'i' } }
      ];
    }

    const sort = { [sortBy]: order === 'asc' ? 1 : -1 };
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [disasters, total] = await Promise.all([
      Disaster.find(filter).sort(sort).skip(skip).limit(parseInt(limit)),
      Disaster.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: disasters,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/disasters/:id - Get single disaster
router.get('/:id', async (req, res) => {
  try {
    const disaster = await Disaster.findById(req.params.id);
    if (!disaster) {
      return res.status(404).json({ success: false, message: 'Disaster not found' });
    }
    res.json({ success: true, data: disaster });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/disasters - Create a disaster
router.post('/', async (req, res) => {
  try {
    const disaster = await Disaster.create(req.body);
    res.status(201).json({ success: true, data: disaster });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PATCH /api/disasters/:id - Update a disaster
router.patch('/:id', async (req, res) => {
  try {
    const disaster = await Disaster.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!disaster) {
      return res.status(404).json({ success: false, message: 'Disaster not found' });
    }
    res.json({ success: true, data: disaster });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
