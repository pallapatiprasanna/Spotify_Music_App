const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  const fixes = [
    {
      titleRegex: /inkem/i,
      coverImage: 'https://talesntunes.wordpress.com/wp-content/uploads/2018/08/vijay-devarakonda-rashmika-mandanna-geetha-govindam-first-look-poster-hd.jpg',
      artistImage: 'https://artistsimages.b-cdn.net/sid-sriram/sid-sriram-1.jpg'
    },
    {
      titleRegex: /yenti/i,
      coverImage: 'https://m.media-amazon.com/images/M/MV5BMWI4MGIzNWEtY2ZkZS00MzZmLWE5N2YtNWIwZDdmMmE0MDdiXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
      artistImage: 'https://www.deccanchronicle.com/h-upload/2025/12/11/1988536-chinmayi.webp'
    },
    {
      titleRegex: /rowdy/i,
      coverImage: 'https://m.media-amazon.com/images/S/pv-target-images/05292cfd34090a4e84c43463f8c3c749132d5c83d7e3f7e6d08bd3b1fe729ad1.jpg',
      artistImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Dhanush_at_63rd_Filmfare_Awards_South.jpg/440px-Dhanush_at_63rd_Filmfare_Awards_South.jpg'
    }
  ];

  for (const fix of fixes) {
    const songs = await Song.find({ title: { $regex: fix.titleRegex } });
    for (const song of songs) {
      if (!song.coverImage || song.coverImage.includes('.svg') || song.coverImage.includes('sample-songs')) {
        song.coverImage = fix.coverImage;
      }
      if (!song.artistImage || song.artistImage.includes('.svg')) {
        song.artistImage = fix.artistImage;
      }
      await song.save();
      console.log(`✅ Fixed: ${song.title} by ${song.artist}`);
    }
  }

  // Show all songs
  const all = await Song.find({}, 'title artist coverImage audioUrl');
  console.log('\n📀 All songs:');
  all.forEach(s => {
    console.log(`  ${s.title} | Image: ${s.coverImage ? '✅' : '❌'} | Audio: ${s.audioUrl ? '✅' : '❌'}`);
  });

  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
