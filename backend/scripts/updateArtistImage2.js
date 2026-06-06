const mongoose = require('mongoose');
const Song = require('../models/Song');
require('dotenv').config();

async function update() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected');

  // Set artistImage2 for songs with two artists
  const song = await Song.findOne({ artist: /S\. P\. Balasubrahmanyam/i });
  if (song) {
    song.artistImage2 = '/images/artist-images/k s chitra.jfif';
    await song.save();
    console.log('Updated artistImage2 for:', song.title, '-', song.artist);
  }

  process.exit(0);
}

update().catch(e => { console.error(e.message); process.exit(1); });
