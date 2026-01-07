const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  artist: {
    type: String,
    required: true,
    trim: true
  },
  mood: {
    type: String,
    required: true
    // Removed enum to allow custom moods
  },
  isCustomMood: {
    type: Boolean,
    default: false
  },
  customMoodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CustomMood',
    default: null
  },
  youtubeUrl: {
    type: String,
    trim: true,
    default: ''
  },
  filePath: {
    type: String,
    trim: true,
    default: ''
  },
  isLocalFile: {
    type: Boolean,
    default: false
  },
  thumbnail: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  youtubeViews: {
    type: Number,
    default: 0
  },
  userPlayCount: {
    type: Number,
    default: 0
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Song', songSchema);

