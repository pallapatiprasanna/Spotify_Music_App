const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  console.log('🔍 Finding duplicate songs...');
  
  const songs = await Song.find({}).sort({ createdAt: 1 });
  const seen = {};
  const toDelete = [];

  for (const song of songs) {
    const key = `${song.title.toLowerCase().trim()}_${song.artist.toLowerCase().trim()}`;
    
    if (seen[key]) {
      // Keep the one with audio, delete the other
      const existing = seen[key];
      if (!existing.audioUrl && song.audioUrl) {
        // New one has audio, keep new, delete old
        // But copy images from old to new if new doesn't have them
        if (!song.coverImage && existing.coverImage) song.coverImage = existing.coverImage;
        if (!song.artistImage && existing.artistImage) song.artistImage = existing.artistImage;
        await song.save();
        toDelete.push(existing._id);
        seen[key] = song;
        console.log(`🔄 Kept newer (with audio): ${song.title}`);
      } else {
        // Old one has audio or both have, keep old, delete new
        if (!existing.audioUrl && song.audioUrl) existing.audioUrl = song.audioUrl;
        if (!existing.coverImage && song.coverImage) existing.coverImage = song.coverImage;
        if (!existing.artistImage && song.artistImage) existing.artistImage = song.artistImage;
        await existing.save();
        toDelete.push(song._id);
        console.log(`🗑️  Deleted duplicate: ${song.title}`);
      }
    } else {
      seen[key] = song;
    }
  }

  if (toDelete.length > 0) {
    await Song.deleteMany({ _id: { $in: toDelete } });
    console.log(`\n✅ Removed ${toDelete.length} duplicate songs!`);
  } else {
    console.log('\n✅ No duplicates found!');
  }

  const remaining = await Song.countDocuments();
  console.log(`📀 Total songs remaining: ${remaining}`);
  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
