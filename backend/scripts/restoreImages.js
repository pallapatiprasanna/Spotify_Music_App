const mongoose = require('mongoose');
const Song = require('../models/Song');

mongoose.connect('mongodb://localhost:27017/spotify-app').then(async () => {
  
  // Real images for each song - cover images and artist images
  const songImages = [
    {
      title: 'Oo Antava',
      artist: 'Indravathi Chauhan',
      coverImage: 'https://ih1.redbubble.net/image.3379739087.4774/flat,750x,075,f-pad,750x1000,f8f8f8.u2.jpg',
      artistImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxWdhGv5s7DVptTHE4o5cvtbnnnLbGQr1j0A&s'
    },
    {
      title: 'Butta Bomma',
      artist: 'Armaan Malik',
      coverImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCso3GZvWX4lM6HF_mlux0UrjezuddNlISCA&s',
      artistImage: 'https://upload.wikimedia.org/wikipedia/commons/1/15/Armaan_Malik_2016.jpg'
    },
    {
      title: 'Saami Saami',
      artist: 'Mounika Yadav',
      coverImage: 'https://ih1.redbubble.net/image.3379739087.4774/flat,750x,075,f-pad,750x1000,f8f8f8.u2.jpg',
      artistImage: 'https://viberate-upload.ams3.cdn.digitaloceanspaces.com/prod/entity/artist/mounika-yadav-m0g9M'
    },
    {
      title: 'Ramuloo Ramulaa',
      artist: 'Anurag Kulkarni, Mangli',
      coverImage: 'https://upload.wikimedia.org/wikipedia/en/0/0f/Ala-Vaikunthapurramuloo_Soundtrack.jpg',
      artistImage: 'https://upload.wikimedia.org/wikipedia/commons/c/cc/Anurag_Kulkarni_at_Idea_Super_Singer_Season_8.jpg'
    },
    {
      title: 'Srivalli',
      artist: 'Javed Ali',
      coverImage: 'https://ih1.redbubble.net/image.3379739087.4774/flat,750x,075,f-pad,750x1000,f8f8f8.u2.jpg',
      artistImage: 'https://st1.bollywoodlife.com/wp-content/uploads/2021/07/Javed-Ali-1.jpg'
    },
    {
      title: 'Inkem Inkem',
      artist: 'Sid Sriram',
      coverImage: 'https://talesntunes.wordpress.com/wp-content/uploads/2018/08/vijay-devarakonda-rashmika-mandanna-geetha-govindam-first-look-poster-hd.jpg',
      artistImage: 'https://artistsimages.b-cdn.net/sid-sriram/sid-sriram-1.jpg'
    },
    {
      title: 'Vachinde',
      artist: 'Madhu Priya',
      coverImage: 'https://m.media-amazon.com/images/S/pv-target-images/da2c8e10a113baf0aa1a13717894aa37a735e43c093930edb0a3615d3add1df3.jpg',
      artistImage: 'https://c.saavncdn.com/artists/Madhu_Priya_002_20250207143023_500x500.jpg'
    },
    {
      title: 'Rowdy Baby',
      artist: 'Dhanush, Dhee',
      coverImage: 'https://m.media-amazon.com/images/S/pv-target-images/05292cfd34090a4e84c43463f8c3c749132d5c83d7e3f7e6d08bd3b1fe729ad1.jpg',
      artistImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Dhanush_at_63rd_Filmfare_Awards_South.jpg/440px-Dhanush_at_63rd_Filmfare_Awards_South.jpg'
    },
    {
      title: 'Yenti Yenti',
      artist: 'Chinmayi',
      coverImage: 'https://m.media-amazon.com/images/M/MV5BMWI4MGIzNWEtY2ZkZS00MzZmLWE5N2YtNWIwZDdmMmE0MDdiXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
      artistImage: 'https://www.deccanchronicle.com/h-upload/2025/12/11/1988536-chinmayi.webp'
    },
    {
      title: 'Maate Vinadhuga',
      artist: 'Sid Sriram',
      coverImage: 'https://m.media-amazon.com/images/M/MV5BMWY5MGY2MTAtY2JlZi00M2EyLTg5ZjItMzM4Y2Q3YmM0MGE5XkEyXkFqcGc@._V1_.jpg',
      artistImage: 'https://artistsimages.b-cdn.net/sid-sriram/sid-sriram-1.jpg'
    },
    {
      title: 'Nee Kannu Neeli Samudram',
      artist: 'Sid Sriram',
      coverImage: 'https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/uppena-et00102429-08-05-2019-12-24-20.jpg',
      artistImage: 'https://artistsimages.b-cdn.net/sid-sriram/sid-sriram-1.jpg'
    },
    {
      title: 'Samajavaragamana',
      artist: 'Sid Sriram',
      coverImage: 'https://upload.wikimedia.org/wikipedia/en/0/0f/Ala-Vaikunthapurramuloo_Soundtrack.jpg',
      artistImage: 'https://artistsimages.b-cdn.net/sid-sriram/sid-sriram-1.jpg'
    }
  ];

  let updated = 0;
  for (const item of songImages) {
    const song = await Song.findOne({ title: item.title, artist: item.artist });
    if (song) {
      // Only restore if image is missing or is a local SVG placeholder
      if (!song.coverImage || song.coverImage.includes('.svg') || song.coverImage.includes('sample-songs') || song.coverImage.includes('album-covers')) {
        song.coverImage = item.coverImage;
      }
      if (!song.artistImage || song.artistImage.includes('.svg')) {
        song.artistImage = item.artistImage;
      }
      await song.save();
      console.log(`✅ Restored images for: ${song.title}`);
      updated++;
    } else {
      console.log(`⚠️  Song not found: ${item.title}`);
    }
  }

  console.log(`\n🎉 Restored images for ${updated} songs!`);
  process.exit();
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
