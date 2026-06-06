const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  // Merge duplicates - keep the one with images, transfer audio
  const groups = [
    { keep: 'Samajavaragamana', remove: 'Samajavaragaman', artist: 'Sid Sriram' },
    { keep: 'Rowdy Baby', remove: 'Rowdy baby', artist: 'Dhanush' },
  ];

  for (const group of groups) {
    const keepSong = await Song.findOne({ title: { $regex: new RegExp(group.keep, 'i') }, artist: { $regex: new RegExp('Dhanush|Sid Sriram', 'i') } });
    const removeSong = await Song.findOne({ title: group.remove });
    
    if (keepSong && removeSong) {
      // Transfer audio from remove to keep if keep doesn't have audio
      if (!keepSong.audioUrl && removeSong.audioUrl) {
        keepSong.audioUrl = removeSong.audioUrl;
        await keepSong.save();
        console.log(`✅ Transferred audio to: ${keepSong.title}`);
      }
      await Song.deleteOne({ _id: removeSong._id });
      console.log(`🗑️  Deleted duplicate: ${removeSong.title}`);
    }
  }

  // Also fix title casing
  await Song.updateOne({ title: 'inkem inkem' }, { $set: { title: 'Inkem Inkem' } });
  await Song.updateOne({ title: 'Rowdy baby' }, { $set: { title: 'Rowdy Baby' } });

  const all = await Song.find({}, 'title artist coverImage audioUrl').sort({ title: 1 });
  console.log('\n📀 Final songs list:');
  all.forEach(s => {
    console.log(`  ${s.title} by ${s.artist} | Image: ${s.coverImage ? '✅' : '❌'} | Audio: ${s.audioUrl ? '✅' : '❌'}`);
  });

  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
