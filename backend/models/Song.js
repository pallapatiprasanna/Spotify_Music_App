const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  artist: {
    type: String,
    required: true
  },
  album: String,
  duration: String,
  coverImage: String,
  artistImage: String,
  artistImage2: String,
  audioUrl: String,
  lyrics: {
    type: String,
    default: ''
  },
  section: {
    type: String,
    enum: ['popular', 'trending', 'both'],
    default: 'both'
  },
  mood: {
    type: String,
    enum: ['happy', 'chill', 'workout', 'focus', 'none'],
    default: 'none'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Song', songSchema);
