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
        // Follow redirect
        downloadImage(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
};

async function main() {
  const destPath = path.join(__dirname, '../../frontend/public/images/artist-images/dhanush.jpg');
  
  const urls = [
    'https://www.cinemaholic.com/wp-content/uploads/2021/03/Dhanush.jpg',
    'https://resize.indiatvnews.com/en/resize/newbucket/1200_-/2023/01/dhanush-1673430836.jpg',
    'https://static.toiimg.com/thumb/msid-93150700,width-1280,height-720,resizemode-4/93150700.jpg',
  ];

  let downloaded = false;
  for (const url of urls) {
    try {
      console.log(`⬇️  Trying: ${url}`);
      await downloadImage(url, destPath);
      const stats = fs.statSync(destPath);
      if (stats.size > 5000) {
        console.log(`✅ Downloaded successfully! Size: ${stats.size} bytes`);
        downloaded = true;
        break;
      } else {
        console.log(`❌ File too small, trying next...`);
      }
    } catch (err) {
      console.log(`❌ Failed: ${err.message}`);
    }
  }

  if (downloaded) {
    // Update database to use local image
    await mongoose.connect('mongodb://localhost:27017/spotify-app');
    const song = await Song.findOne({ title: { $regex: /rowdy baby/i } });
    if (song) {
      song.artistImage = '/images/artist-images/dhanush.jpg';
      await song.save();
      console.log(`✅ Database updated with local Dhanush image!`);
    }
    mongoose.disconnect();
  } else {
    console.log('❌ Could not download image. Please manually save dhanush.jpg to frontend/public/images/artist-images/');
  }
}

main().catch(console.error);
