const mongoose = require('mongoose');
const Song = require('../models/Song');
require('dotenv').config();

async function updateImages() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const updates = [
    { pattern: /S\. P\. Balasubrahmanyam/i, image: '/images/artist-images/s p balasubrahmanyam.avif' },
    { pattern: /Haricharan/i, image: '/images/artist-images/Haricharan_Stage.jfif' },
    { pattern: /Rakendu Mouli/i, image: '/images/artist-images/Rakendu_Mouli.jpg' },
    { pattern: /Ranjith Govind/i, image: '/images/artist-images/Ranjith Govind.jfif' },
    { pattern: /Radhan/i, image: '/images/artist-images/Radhan.jfif' },
  ];

  for (const u of updates) {
    const songs = await Song.find({ artist: u.pattern });
    for (const song of songs) {
      song.artistImage = u.image;
      await song.save();
      console.log('Updated:', song.artist, '->', u.image);
    }
  }

  console.log('Done!');
  process.exit(0);
}

updateImages().catch(e => { console.error(e.message); process.exit(1); });
