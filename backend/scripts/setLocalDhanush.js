const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  const song = await Song.findOne({ title: { $regex: /rowdy baby/i } });
  
  if (song) {
    // Use local image path
    song.artistImage = '/images/artist-images/dhanush.jpg';
    await song.save();
    console.log(`✅ Set local Dhanush image for: ${song.title}`);
  }

  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
