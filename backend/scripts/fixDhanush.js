const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  // Try multiple working Dhanush image URLs
  const dhanushImages = [
    'https://m.media-amazon.com/images/M/MV5BMTkxNzg5NDg5MF5BMl5BanBnXkFtZTgwMTY0NzU1MDE@._V1_.jpg',
    'https://i.pinimg.com/736x/8b/2e/f4/8b2ef4b3c3c3c3c3c3c3c3c3c3c3c3c3.jpg',
    'https://www.cinemaholic.com/wp-content/uploads/2021/03/Dhanush.jpg',
    'https://resize.indiatvnews.com/en/resize/newbucket/1200_-/2023/01/dhanush-1673430836.jpg'
  ];

  const song = await Song.findOne({ title: { $regex: /rowdy baby/i } });
  
  if (song) {
    song.artist = 'Dhanush';
    song.artistImage = dhanushImages[0];
    await song.save();
    console.log(`✅ Updated Dhanush image`);
    console.log(`   Title: ${song.title}`);
    console.log(`   Artist: ${song.artist}`);
    console.log(`   Image URL: ${song.artistImage}`);
  }

  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
