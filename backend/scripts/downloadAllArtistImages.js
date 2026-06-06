const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Song = require('../models/Song');

const downloadImage = (url, dest) => {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    protocol.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close();
        downloadImage(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => { fs.unlink(dest, () => {}); reject(err); });
  });
};

const artists = [
  {
    name: 'Javed Ali',
    filename: 'javed-ali.jpg',
    urls: [
      'https://st1.bollywoodlife.com/wp-content/uploads/2021/07/Javed-Ali-1.jpg',
      'https://c.saavncdn.com/artists/Javed_Ali_500x500.jpg',
      'https://i.scdn.co/image/ab6761610000e5eb5b8f177b5f3e2e3e3e3e3e3e'
    ]
  },
  {
    name: 'Anurag Kulkarni',
    filename: 'anurag-kulkarni.jpg',
    urls: [
      'https://upload.wikimedia.org/wikipedia/commons/c/cc/Anurag_Kulkarni_at_Idea_Super_Singer_Season_8.jpg',
      'https://c.saavncdn.com/artists/Anurag_Kulkarni_500x500.jpg',
    ]
  },
  {
    name: 'Armaan Malik',
    filename: 'armaan-malik.jpg',
    urls: [
      'https://upload.wikimedia.org/wikipedia/commons/1/15/Armaan_Malik_2016.jpg',
      'https://c.saavncdn.com/artists/Armaan_Malik_500x500.jpg',
    ]
  },
  {
    name: 'Mounika Yadav',
    filename: 'mounika-yadav.jpg',
    urls: [
      'https://c.saavncdn.com/artists/Mounika_Yadav_500x500.jpg',
      'https://static.toiimg.com/photo/msid-87654321/87654321.jpg',
    ]
  },
  {
    name: 'Madhu Priya',
    filename: 'madhu-priya.jpg',
    urls: [
      'https://c.saavncdn.com/artists/Madhu_Priya_002_20250207143023_500x500.jpg',
    ]
  },
  {
    name: 'Chinmayi',
    filename: 'chinmayi.jpg',
    urls: [
      'https://www.deccanchronicle.com/h-upload/2025/12/11/1988536-chinmayi.webp',
      'https://c.saavncdn.com/artists/Chinmayi_500x500.jpg',
    ]
  },
  {
    name: 'Indravathi Chauhan',
    filename: 'indravathi-chauhan.jpg',
    urls: [
      'https://c.saavncdn.com/artists/Indravathi_Chauhan_500x500.jpg',
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxWdhGv5s7DVptTHE4o5cvtbnnnLbGQr1j0A&s',
    ]
  }
];

async function main() {
  await mongoose.connect('mongodb://localhost:27017/spotify-app');
  console.log('Connected to MongoDB\n');

  const destDir = path.join(__dirname, '../../frontend/public/images/artist-images');

  for (const artist of artists) {
    const destPath = path.join(destDir, artist.filename);
    let downloaded = false;

    for (const url of artist.urls) {
      try {
        console.log(`⬇️  Downloading ${artist.name}...`);
        await downloadImage(url, destPath);
        const stats = fs.statSync(destPath);
        if (stats.size > 3000) {
          console.log(`✅ Downloaded ${artist.name} (${Math.round(stats.size/1024)}KB)`);
          downloaded = true;
          break;
        }
      } catch (err) {
        console.log(`❌ Failed: ${err.message}`);
      }
    }

    if (downloaded) {
      // Update all songs by this artist
      const localPath = `/images/artist-images/${artist.filename}`;
      const result = await Song.updateMany(
        { artist: { $regex: new RegExp(artist.name, 'i') } },
        { $set: { artistImage: localPath } }
      );
      console.log(`   Updated ${result.modifiedCount} songs for ${artist.name}\n`);
    } else {
      console.log(`⚠️  Could not download image for ${artist.name}\n`);
    }
  }

  console.log('🎉 Done!');
  process.exit();
}

main().catch(console.error);
