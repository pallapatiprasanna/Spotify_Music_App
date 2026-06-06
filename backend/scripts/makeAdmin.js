const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Usage: node scripts/makeAdmin.js <email>

async function makeAdmin() {
  try {
    const email = process.argv[2];
    
    if (!email) {
      console.log('Usage: node scripts/makeAdmin.js <email>');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const user = await User.findOne({ email });
    
    if (!user) {
      console.log(`User with email ${email} not found`);
      process.exit(1);
    }

    user.role = 'admin';
    await user.save();

    console.log(`✓ User ${user.username} (${user.email}) is now an admin!`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

makeAdmin();
