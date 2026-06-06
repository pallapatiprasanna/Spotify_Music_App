const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  const songs = await Song.find({}, 'title artist artistImage coverImage');
  songs.forEach(s => {
    console.log(`Title: ${s.title}`);
    console.log(`Artist: ${s.artist}`);
    console.log(`ArtistImage: ${s.artistImage}`);
    console.log(`CoverImage: ${s.coverImage}`);
    console.log('---');
  });
  process.exit();
});
