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

async function main() {
  const destPath = path.join(__dirname, '../../frontend/public/images/artist-images/indravathi-chauhan.jpg');

  const urls = [
    'https://c.saavncdn.com/artists/Indravathi_Chauhan_500x500.jpg',
    'https://static.toiimg.com/photo/msid-87654322/87654322.jpg',
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxWdhGv5s7DVptTHE4o5cvtbnnnLbGQr1j0A&s',
  ];

  let downloaded = false;
  for (const url of urls) {
    try {
      console.log(`⬇️  Trying: ${url}`);
      await downloadImage(url, destPath);
      const stats = fs.statSync(destPath);
      if (stats.size > 5000) {
        console.log(`✅ Downloaded! Size: ${Math.round(stats.size/1024)}KB`);
        downloaded = true;
        break;
      } else {
        console.log(`❌ Too small, trying next...`);
      }
    } catch (err) {
      console.log(`❌ Failed: ${err.message}`);
    }
  }

  if (downloaded) {
    await mongoose.connect('mongodb://localhost:27017/spotify-app');
    const result = await Song.updateMany(
      { artist: { $regex: /indravathi/i } },
      { $set: { artistImage: '/images/artist-images/indravathi-chauhan.jpg' } }
    );
    console.log(`✅ Updated ${result.modifiedCount} songs for Indravathi Chauhan!`);
    mongoose.disconnect();
  } else {
    console.log('❌ Could not download. Please manually save indravathi-chauhan.jpg');
  }
}

main().catch(console.error);
