const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  // Song with cover but no audio
  const withCover = await Song.findById('699c2d81b637a0e409c4900f');
  // Song with audio but no cover (duplicate)
  const withAudio = await Song.findById('6a045327d27323684bdaeabf');

  if (withCover && withAudio) {
    // Transfer audio to the song with cover
    withCover.audioUrl = withAudio.audioUrl;
    await withCover.save();
    console.log(`✅ Transferred audio to: ${withCover.title}`);
    console.log(`   Audio: ${withCover.audioUrl}`);

    // Delete the duplicate
    await Song.findByIdAndDelete('6a045327d27323684bdaeabf');
    console.log(`🗑️  Deleted duplicate: ${withAudio.title} by ${withAudio.artist}`);
  }

  const remaining = await Song.countDocuments();
  console.log(`\n📀 Total songs: ${remaining}`);
  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
