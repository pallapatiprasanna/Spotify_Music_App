const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  const song = await Song.findOne({ title: { $regex: /nee kannu/i } });
  
  if (song) {
    console.log(`Before: ${song.title} - ${song.artist}`);
    song.artist = 'Javed Ali';
    song.artistImage = 'https://st1.bollywoodlife.com/wp-content/uploads/2021/07/Javed-Ali-1.jpg';
    await song.save();
    console.log(`After: ${song.title} - ${song.artist}`);
    console.log('✅ Fixed!');
  } else {
    console.log('❌ Song not found');
  }

  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
