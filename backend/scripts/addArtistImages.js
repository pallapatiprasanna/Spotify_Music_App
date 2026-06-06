const mongoose = require('mongoose');
const Song = require('../models/Song');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/spotify-app', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Artist images - You can use:
// 1. Local file paths: '/images/artist-images/artist-name.jpg'
// 2. External URLs: 'https://example.com/image.jpg'
// 3. SVG data URIs (current placeholders)
const artistImages = {
  'Sid Sriram': '/images/artist-images/sid-sriram.jpg', // Replace with actual image
  'Dhanush, Dhee': '/images/artist-images/dhanush-dhee.jpg',
  'Chinmayi': '/images/artist-images/chinmayi.jpg',
  'Javed Ali': '/images/artist-images/javed-ali.jpg',
  'Madhu Priya': '/images/artist-images/madhu-priya.jpg',
  'Anurag Kulkarni, Mangli': '/images/artist-images/anurag-mangli.jpg',
  'Armaan Malik': '/images/artist-images/armaan-malik.jpg',
  'Dhanush': '/images/artist-images/dhanush.jpg',
  'Shreya Ghoshal': '/images/artist-images/shreya-ghoshal.jpg',
  'Haricharan': '/images/artist-images/haricharan.jpg',
  'Anurag Kulkarni': '/images/artist-images/anurag-kulkarni.jpg',
  'Sid Sriram, Chinmayi': '/images/artist-images/sid-chinmayi.jpg',
  'Indravathi Chauhan': '/images/artist-images/indravathi-chauhan.jpg',
  'Mounika Yadav': '/images/artist-images/mounika-yadav.jpg',
};

async function addArtistImages() {
  try {
    console.log('🎨 Starting to add artist images...');
    
    const songs = await Song.find({});
    console.log(`📀 Found ${songs.length} songs`);
    
    let updatedCount = 0;
    
    for (const song of songs) {
      const artistImage = artistImages[song.artist];
      
      if (artistImage) {
        song.artistImage = artistImage;
        await song.save();
        console.log(`✅ Updated artist image for: ${song.title} by ${song.artist}`);
        updatedCount++;
      } else {
        console.log(`⚠️  No artist image found for: ${song.artist}`);
      }
    }
    
    console.log(`\n🎉 Successfully updated ${updatedCount} songs with artist images!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

addArtistImages();
