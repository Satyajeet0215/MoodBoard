const mongoose = require('mongoose');

const customMoodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  color: {
    type: String,
    required: true,
    default: '#8B5CF6' // Default purple
  },
  gradientFrom: {
    type: String,
    required: true,
    default: '#8B5CF6' // Default purple
  },
  gradientTo: {
    type: String,
    required: true,
    default: '#7C3AED' // Default purple darker
  },
  bgColor: {
    type: String,
    required: true,
    default: 'bg-purple-50'
  },
  borderColor: {
    type: String,
    required: true,
    default: 'border-purple-300'
  },
  tagColor: {
    type: String,
    required: true,
    default: 'bg-purple-400'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Ensure user can't have duplicate mood names
customMoodSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('CustomMood', customMoodSchema);

