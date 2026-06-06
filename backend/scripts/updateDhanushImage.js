const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  const newImage = 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Dhanush_at_63rd_Filmfare_Awards_South.jpg/440px-Dhanush_at_63rd_Filmfare_Awards_South.jpg';

  const result = await Song.updateMany(
    { artist: { $regex: 'Dhanush', $options: 'i' } },
    { $set: { artistImage: newImage } }
  );

  console.log(`✅ Updated ${result.modifiedCount} songs with new Dhanush image`);
  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
