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
        downloadImage(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (err) => { fs.unlink(dest, () => {}); reject(err); });
  });
};

async function main() {
  const destPath = path.join(__dirname, '../../frontend/public/images/artist-images/sid-sriram.jpg');

  const urls = [
    'https://artistsimages.b-cdn.net/sid-sriram/sid-sriram-1.jpg',
    'https://static.toiimg.com/thumb/msid-88123456,width-1280,height-720,resizemode-4/88123456.jpg',
    'https://www.hindustantimes.com/ht-img/img/2023/01/01/1600x900/sid_sriram_1672556400000_1672556400000.jpg',
    'https://c.saavncdn.com/artists/Sid_Sriram_004_20230101000000_500x500.jpg',
  ];

  let downloaded = false;
  for (const url of urls) {
    try {
      console.log(`⬇️  Trying: ${url}`);
      await downloadImage(url, destPath);
      const stats = fs.statSync(destPath);
      if (stats.size > 5000) {
        console.log(`✅ Downloaded! Size: ${stats.size} bytes`);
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
    // Update all Sid Sriram songs
    const result = await Song.updateMany(
      { artist: { $regex: /sid sriram/i } },
      { $set: { artistImage: '/images/artist-images/sid-sriram.jpg' } }
    );
    console.log(`✅ Updated ${result.modifiedCount} Sid Sriram songs in database!`);
    mongoose.disconnect();
  } else {
    console.log('❌ Could not download. Please manually save sid-sriram.jpg to frontend/public/images/artist-images/');
  }
}

main().catch(console.error);
