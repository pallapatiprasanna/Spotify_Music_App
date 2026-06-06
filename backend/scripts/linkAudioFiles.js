const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  // MP3 files sorted by upload time - match to songs you added
  // Based on the order you mentioned adding them
  const audioMappings = [
    { title: 'Samajavaragamana', artist: 'Sid Sriram', audio: '/uploads/1777461304722-47154674.mp3' },
    { title: 'Yenti Yenti', artist: 'Chinmayi', audio: '/uploads/1777461959625-34128773.mp3' },
    { title: 'Inkem Inkem', artist: 'Sid Sriram', audio: '/uploads/1777462440146-647312955.mp3' },
    { title: 'Rowdy Baby', artist: 'Dhanush', audio: '/uploads/1777546302675-383908501.mp3' },
    { title: 'Srivalli', artist: 'Sid Sriram', audio: '/uploads/1777548845589-91449750.mp3' },
    { title: 'Maate Vinadhuga', artist: 'Sid Sriram', audio: '/uploads/1777549920700-217005641.mp3' },
    { title: 'Nee Kannu Neeli Samudram', artist: 'Javed Ali', audio: '/uploads/1777550314585-472119730.mp3' },
    { title: 'Saami Saami', artist: 'Mounika Yadav', audio: '/uploads/1777633094449-277599594.mp3' },
    { title: 'Vachinde', artist: 'Madhu Priya', audio: '/uploads/1777633862133-540708962.mp3' },
  ];

  let updated = 0;
  for (const mapping of audioMappings) {
    const song = await Song.findOne({ 
      title: { $regex: new RegExp(mapping.title, 'i') }
    });
    if (song) {
      song.audioUrl = mapping.audio;
      await song.save();
      console.log(`✅ Linked audio: ${song.title} → ${mapping.audio}`);
      updated++;
    } else {
      console.log(`⚠️  Song not found: ${mapping.title}`);
    }
  }

  console.log(`\n🎉 Linked audio for ${updated} songs!`);
  
  // Show remaining songs without audio
  const noAudio = await Song.find({ audioUrl: { $in: ['', null] } }, 'title artist');
  if (noAudio.length > 0) {
    console.log('\n❌ Songs still without audio:');
    noAudio.forEach(s => console.log(`  - ${s.title} by ${s.artist}`));
  }
  
  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
