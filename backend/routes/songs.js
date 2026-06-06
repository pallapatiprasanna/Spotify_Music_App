const express = require('express');
const Song = require('../models/Song');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const upload = require('../middleware/upload');

const router = express.Router();

// Get all songs
router.get('/', auth, async (req, res) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 });
    res.json(songs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single song
router.get('/:id', auth, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }
    res.json(song);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add new song or update existing (admin only)
router.post('/', adminAuth, upload.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'artistImage', maxCount: 1 },
  { name: 'audioFile', maxCount: 1 }
]), async (req, res) => {
  try {
    const titleRegex = new RegExp('^' + req.body.title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
    const artistRegex = new RegExp('^' + req.body.artist.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');

    const existingSong = await Song.findOne({
      title: { $regex: titleRegex },
      artist: { $regex: artistRegex }
    });

    const newCoverImage = req.files?.coverImage ? `/uploads/${req.files.coverImage[0].filename}` : null;
    const newArtistImage = req.files?.artistImage ? `/uploads/${req.files.artistImage[0].filename}` : null;
    const newAudioUrl = req.files?.audioFile ? `/uploads/${req.files.audioFile[0].filename}` : null;

    if (existingSong) {
      if (newAudioUrl) existingSong.audioUrl = newAudioUrl;
      if (newCoverImage) existingSong.coverImage = newCoverImage;
      if (newArtistImage) existingSong.artistImage = newArtistImage;
      if (req.body.album) existingSong.album = req.body.album;
      if (req.body.duration) existingSong.duration = req.body.duration;
      if (req.body.lyrics) existingSong.lyrics = req.body.lyrics;
      if (req.body.section) existingSong.section = req.body.section;
      if (req.body.mood) existingSong.mood = req.body.mood;

      await existingSong.save();
      return res.status(200).json({
        message: 'Song updated successfully!',
        song: existingSong
      });
    }

    const songData = {
      title: req.body.title.trim(),
      artist: req.body.artist.trim(),
      album: req.body.album,
      duration: req.body.duration,
      lyrics: req.body.lyrics || '',
      coverImage: newCoverImage || '',
      artistImage: newArtistImage || '',
      audioUrl: newAudioUrl || '',
      section: req.body.section || 'both',
      mood: req.body.mood || 'none'
    };

    const song = new Song(songData);
    await song.save();
    res.status(201).json(song);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update song by ID (admin only) - for ManageSongs edit
router.put('/:id', adminAuth, upload.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'artistImage', maxCount: 1 },
  { name: 'audioFile', maxCount: 1 }
]), async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    // Update text fields
    if (req.body.title) song.title = req.body.title.trim();
    if (req.body.artist) song.artist = req.body.artist.trim();
    if (req.body.album !== undefined) song.album = req.body.album;
    if (req.body.duration !== undefined) song.duration = req.body.duration;
    if (req.body.lyrics !== undefined) song.lyrics = req.body.lyrics;
    if (req.body.section) song.section = req.body.section;
    if (req.body.mood !== undefined) song.mood = req.body.mood;

    // Update files if provided
    if (req.files?.coverImage) song.coverImage = `/uploads/${req.files.coverImage[0].filename}`;
    if (req.files?.artistImage) song.artistImage = `/uploads/${req.files.artistImage[0].filename}`;
    if (req.files?.audioFile) song.audioUrl = `/uploads/${req.files.audioFile[0].filename}`;

    await song.save();
    res.json({ message: 'Song updated successfully!', song });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete song (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const song = await Song.findByIdAndDelete(req.params.id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }
    res.json({ message: 'Song deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
