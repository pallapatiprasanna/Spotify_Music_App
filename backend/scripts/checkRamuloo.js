const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  const songs = await Song.find({ title: { $regex: /ramuloo/i } }, '-__v -lyrics');
  songs.forEach(s => {
    console.log(`ID: ${s._id}`);
    console.log(`Title: ${s.title}`);
    console.log(`Artist: ${s.artist}`);
    console.log(`Cover: ${s.coverImage ? 'YES' : 'NO'}`);
    console.log(`Audio: ${s.audioUrl ? 'YES' : 'NO'}`);
    console.log('---');
  });
  process.exit();
});
