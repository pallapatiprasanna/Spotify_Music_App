const mongoose = require('mongoose');
const Song = require('../models/Song');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Create simple colored PNG images as base64
const createColoredImage = (color) => {
  // This is a tiny 1x1 PNG in base64 that we'll use as placeholder
  // In a real app, you'd use actual album cover images
  const colors = {
    red: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2ZmNTc1NyIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    blue: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzY2NjZmZiIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    green: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzExZGQ4OCIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    pink: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2ZmNjZjNCIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    yellow: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2ZmZGQ1NSIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    purple: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2E4NTVmNyIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    orange: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2ZmOTk0NCIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    cyan: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzAwYzZmZiIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    teal: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzRlY2RjNCIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    coral: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2ZmNmI2YiIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    spotify: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iIzFkYjk1NCIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4=',
    magenta: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgZmlsbD0iI2ZmMDA4OCIvPjx0ZXh0IHg9IjE1MCIgeT0iMTUwIiBmb250LXNpemU9IjQwIiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuKZqzwvdGV4dD48L3N2Zz4='
  };
  return colors[color] || colors.spotify;
};

const sampleSongs = [
  {
    title: "Oo Antava",
    artist: "Indravathi Chauhan",
    album: "Pushpa",
    duration: "3:15",
    coverImage: "/images/sample-songs/song1.svg"
  },
  {
    title: "Butta Bomma",
    artist: "Armaan Malik",
    album: "Ala Vaikunthapurramuloo",
    duration: "4:02",
    coverImage: "/images/sample-songs/song2.svg"
  },
  {
    title: "Saami Saami",
    artist: "Mounika Yadav",
    album: "Pushpa",
    duration: "3:38",
    coverImage: "/images/sample-songs/song3.svg"
  },
  {
    title: "Ramuloo Ramulaa",
    artist: "Anurag Kulkarni, Mangli",
    album: "Ala Vaikunthapurramuloo",
    duration: "4:15",
    coverImage: "/images/sample-songs/song4.svg"
  },
  {
    title: "Srivalli",
    artist: "Javed Ali",
    album: "Pushpa",
    duration: "4:20",
    coverImage: "/images/sample-songs/song5.svg"
  },
  {
    title: "Inkem Inkem",
    artist: "Sid Sriram",
    album: "Geetha Govindam",
    duration: "3:45",
    coverImage: "/images/sample-songs/song6.svg"
  },
  {
    title: "Vachinde",
    artist: "Madhu Priya",
    album: "Fidaa",
    duration: "4:10",
    coverImage: "/images/album-covers/cover1.svg"
  },
  {
    title: "Rowdy Baby",
    artist: "Dhanush, Dhee",
    album: "Maari 2",
    duration: "4:48",
    coverImage: "/images/album-covers/cover2.svg"
  },
  {
    title: "Yenti Yenti",
    artist: "Chinmayi",
    album: "Geetha Govindam",
    duration: "3:52",
    coverImage: "/images/album-covers/cover3.svg"
  },
  {
    title: "Maate Vinadhuga",
    artist: "Sid Sriram",
    album: "Taxiwaala",
    duration: "4:25",
    coverImage: "/images/album-covers/cover4.svg"
  },
  {
    title: "Nee Kannu Neeli Samudram",
    artist: "Sid Sriram",
    album: "Uppena",
    duration: "4:35",
    coverImage: "/images/album-covers/cover5.svg"
  },
  {
    title: "Samajavaragamana",
    artist: "Sid Sriram",
    album: "Ala Vaikunthapurramuloo",
    duration: "4:18",
    coverImage: "/images/album-covers/cover6.svg"
  }
];

async function addSongsWithImages() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    await Song.deleteMany({});
    console.log('✓ Cleared existing songs');

    await Song.insertMany(sampleSongs);
    console.log(`✓ Added ${sampleSongs.length} songs with colorful images!`);

    console.log('\n🎵 Songs added:');
    sampleSongs.forEach((song, index) => {
      console.log(`   ${index + 1}. ${song.title} - ${song.artist}`);
    });

    console.log('\n✅ All done! Refresh your browser to see the songs with images!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

addSongsWithImages();
