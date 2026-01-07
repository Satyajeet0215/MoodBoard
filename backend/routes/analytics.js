const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Song = require('../models/Song');
const CustomMood = require('../models/CustomMood');

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ message: 'Analytics route is working' });
});

// Get mood analytics for today
router.get('/today', auth, async (req, res) => {
  try {
    // Get all songs for the user
    const songs = await Song.find({ userId: req.user._id });

    // Get custom moods for the user
    const customMoods = await CustomMood.find({ userId: req.user._id });
    const customMoodMap = {};
    customMoods.forEach(mood => {
      customMoodMap[mood._id.toString()] = mood.name;
    });

    // Group songs by mood and calculate total plays
    const moodStats = {};
    const defaultMoods = ['Happy', 'Sad', 'Calm', 'Energetic', 'Romantic', 'Focused'];

    // Initialize all moods with 0 plays
    defaultMoods.forEach(mood => {
      moodStats[mood] = {
        name: mood,
        plays: 0,
        songCount: 0
      };
    });

    // Process each song
    songs.forEach(song => {
      let moodName = song.mood;
      
      // If it's a custom mood, get the name from customMoodMap
      if (song.isCustomMood && song.customMoodId) {
        const customMoodIdStr = song.customMoodId.toString();
        moodName = customMoodMap[customMoodIdStr] || song.mood;
      }

      // Initialize custom mood if not already in stats
      if (!moodStats[moodName]) {
        moodStats[moodName] = {
          name: moodName,
          plays: 0,
          songCount: 0
        };
      }

      // Add plays and song count (only count songs with plays > 0 for songCount)
      const playCount = song.userPlayCount || 0;
      moodStats[moodName].plays += playCount;
      if (playCount > 0) {
        moodStats[moodName].songCount += 1;
      }
    });

    // Convert to array and sort by plays
    const moodArray = Object.values(moodStats)
      .filter(mood => mood.plays > 0) // Only include moods with plays
      .sort((a, b) => b.plays - a.plays);

    // Find dominant mood (mood with most plays)
    const dominantMood = moodArray.length > 0 && moodArray[0].plays > 0 
      ? moodArray[0].name 
      : null;

    // Calculate totals
    const totalPlays = moodArray.reduce((sum, mood) => sum + mood.plays, 0);
    const totalSongs = songs.length;

    res.json({
      moodStats: moodArray,
      dominantMood,
      totalPlays,
      totalSongs
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ message: error.message || 'Failed to fetch analytics' });
  }
});

module.exports = router;
