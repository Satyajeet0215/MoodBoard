const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const CustomMood = require('../models/CustomMood');
const Song = require('../models/Song');

// Get all custom moods for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const customMoods = await CustomMood.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(customMoods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single custom mood
router.get('/:id', auth, async (req, res) => {
  try {
    const customMood = await CustomMood.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!customMood) {
      return res.status(404).json({ message: 'Custom mood not found' });
    }
    
    res.json(customMood);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new custom mood
router.post('/', auth, async (req, res) => {
  try {
    const { name, color, gradientFrom, gradientTo, bgColor, borderColor, tagColor } = req.body;

    // Validation
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Mood name is required' });
    }

    // Check if mood name already exists for this user
    const existingMood = await CustomMood.findOne({ 
      userId: req.user._id, 
      name: name.trim() 
    });

    if (existingMood) {
      return res.status(400).json({ message: 'A mood with this name already exists' });
    }

    // Check if it conflicts with default moods
    const defaultMoods = ['Happy', 'Sad', 'Calm', 'Energetic', 'Romantic', 'Focused'];
    if (defaultMoods.includes(name.trim())) {
      return res.status(400).json({ message: 'This name is reserved for a default mood' });
    }

    const customMood = new CustomMood({
      name: name.trim(),
      color: color || '#8B5CF6',
      gradientFrom: gradientFrom || '#8B5CF6',
      gradientTo: gradientTo || '#7C3AED',
      bgColor: bgColor || 'bg-purple-50',
      borderColor: borderColor || 'border-purple-300',
      tagColor: tagColor || 'bg-purple-400',
      userId: req.user._id
    });

    await customMood.save();
    res.status(201).json(customMood);
  } catch (error) {
    console.error('Error creating custom mood:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A mood with this name already exists' });
    }
    res.status(500).json({ message: error.message || 'Failed to create custom mood' });
  }
});

// Update a custom mood
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, color, gradientFrom, gradientTo, bgColor, borderColor, tagColor } = req.body;

    const customMood = await CustomMood.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!customMood) {
      return res.status(404).json({ message: 'Custom mood not found' });
    }

    if (name && name.trim()) {
      // Check if new name conflicts with existing mood
      const existingMood = await CustomMood.findOne({ 
        userId: req.user._id, 
        name: name.trim(),
        _id: { $ne: req.params.id }
      });

      if (existingMood) {
        return res.status(400).json({ message: 'A mood with this name already exists' });
      }

      const defaultMoods = ['Happy', 'Sad', 'Calm', 'Energetic', 'Romantic', 'Focused'];
      if (defaultMoods.includes(name.trim())) {
        return res.status(400).json({ message: 'This name is reserved for a default mood' });
      }

      customMood.name = name.trim();
    }

    if (color) customMood.color = color;
    if (gradientFrom) customMood.gradientFrom = gradientFrom;
    if (gradientTo) customMood.gradientTo = gradientTo;
    if (bgColor) customMood.bgColor = bgColor;
    if (borderColor) customMood.borderColor = borderColor;
    if (tagColor) customMood.tagColor = tagColor;

    await customMood.save();
    res.json(customMood);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'A mood with this name already exists' });
    }
    res.status(500).json({ message: error.message });
  }
});

// Delete a custom mood
router.delete('/:id', auth, async (req, res) => {
  try {
    const customMood = await CustomMood.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!customMood) {
      return res.status(404).json({ message: 'Custom mood not found' });
    }

    // Update all songs with this custom mood to remove the custom mood reference
    await Song.updateMany(
      { customMoodId: req.params.id, userId: req.user._id },
      { 
        $unset: { customMoodId: 1, isCustomMood: 1 },
        mood: 'Other' // Set a default mood or you could delete the songs
      }
    );

    await CustomMood.deleteOne({ _id: req.params.id });
    res.json({ message: 'Custom mood deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

