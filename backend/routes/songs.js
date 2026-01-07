const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Song = require('../models/Song');
const CustomMood = require('../models/CustomMood');
const upload = require('../middleware/upload');
const optionalUpload = upload.optional;
const path = require('path');
const fs = require('fs');

// Helper function to extract YouTube video ID and get thumbnail
const getYouTubeThumbnail = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = (match && match[2].length === 11) ? match[2] : null;
  if (videoId) {
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  }
  return '';
};

// Get all songs for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const songs = await Song.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(songs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get songs filtered by mood
router.get('/mood/:mood', auth, async (req, res) => {
  try {
    const { mood } = req.params;
    const defaultMoods = ['Happy', 'Sad', 'Calm', 'Energetic', 'Romantic', 'Focused'];
    
    // Check if it's a default mood or custom mood
    let query = { userId: req.user._id };
    
    if (defaultMoods.includes(mood)) {
      query.mood = mood;
      query.isCustomMood = { $ne: true }; // Exclude custom moods with same name
    } else {
      // It's a custom mood - find by custom mood name
      const customMood = await CustomMood.findOne({ 
        name: mood, 
        userId: req.user._id 
      });
      
      if (!customMood) {
        return res.status(400).json({ message: 'Invalid mood' });
      }
      
      query.customMoodId = customMood._id;
      query.isCustomMood = true;
    }

    const songs = await Song.find(query).sort({ createdAt: -1 });
    
    res.json(songs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new song (with file upload support)
// Use optional upload to handle both file uploads and YouTube URLs
router.post('/', auth, optionalUpload, async (req, res) => {
  try {
    // Parse form data - handle both JSON and multipart/form-data
    const title = req.body.title;
    const artist = req.body.artist;
    const mood = req.body.mood;
    const youtubeUrl = req.body.youtubeUrl || '';
    const notes = req.body.notes || '';
    const isLocalFile = req.body.isLocalFile;

    // Validation
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Please provide title' });
    }

    if (!artist || !artist.trim()) {
      return res.status(400).json({ message: 'Please provide artist' });
    }

    if (!mood || !mood.trim()) {
      return res.status(400).json({ message: 'Please provide mood' });
    }

    // Check if it's a default mood or custom mood
    const defaultMoods = ['Happy', 'Sad', 'Calm', 'Energetic', 'Romantic', 'Focused'];
    const isDefaultMood = defaultMoods.includes(mood);
    
    let customMoodId = null;
    let isCustomMood = false;
    
    if (!isDefaultMood) {
      // Check if it's a custom mood
      const customMood = await CustomMood.findOne({ 
        name: mood, 
        userId: req.user._id 
      });
      
      if (!customMood) {
        return res.status(400).json({ message: 'Invalid mood. Please select a valid mood.' });
      }
      
      customMoodId = customMood._id;
      isCustomMood = true;
    }

    // Check if it's a local file or YouTube URL
    const isLocal = isLocalFile === 'true' || isLocalFile === true || req.file;
    
    if (isLocal) {
      // Local file upload
      if (!req.file) {
        return res.status(400).json({ message: 'Please upload an audio file' });
      }

      const filePath = `/uploads/songs/${req.file.filename}`;
      const song = new Song({
        title: title.trim(),
        artist: artist.trim(),
        mood,
        isCustomMood,
        customMoodId,
        filePath,
        isLocalFile: true,
        youtubeUrl: '',
        thumbnail: '',
        notes: notes.trim(),
        youtubeViews: 0,
        userPlayCount: 0,
        userId: req.user._id
      });

      await song.save();
      res.status(201).json(song);
    } else {
      // YouTube URL
      if (!youtubeUrl || !youtubeUrl.trim()) {
        return res.status(400).json({ message: 'Please provide YouTube URL or upload a file' });
      }

      // Get thumbnail from YouTube URL
      const thumbnail = getYouTubeThumbnail(youtubeUrl);

      const song = new Song({
        title: title.trim(),
        artist: artist.trim(),
        mood,
        isCustomMood,
        customMoodId,
        youtubeUrl: youtubeUrl.trim(),
        thumbnail,
        filePath: '',
        isLocalFile: false,
        notes: notes.trim(),
        youtubeViews: 0,
        userPlayCount: 0,
        userId: req.user._id
      });

      await song.save();
      res.status(201).json(song);
    }
  } catch (error) {
    // Delete uploaded file if song creation fails
    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', 'songs', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    res.status(500).json({ message: error.message });
  }
});

// Update play count
router.patch('/:id/play', auth, async (req, res) => {
  try {
    const song = await Song.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    song.userPlayCount += 1;
    await song.save();
    
    res.json(song);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a song
router.delete('/:id', auth, async (req, res) => {
  try {
    const song = await Song.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    // Delete file if it's a local file
    if (song.isLocalFile && song.filePath) {
      const filePath = path.join(__dirname, '..', song.filePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Song.deleteOne({ _id: req.params.id });
    res.json({ message: 'Song deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

