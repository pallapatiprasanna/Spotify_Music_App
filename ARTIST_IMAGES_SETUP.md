# Artist Images Setup Guide

## How to Add Real Artist Images

### Step 1: Prepare Your Images
Collect artist photos (JPG, PNG, or WEBP format) and name them according to the artist names in your database.

### Step 2: Place Images in the Folder
Copy your artist image files to: `frontend/public/images/artist-images/`

Use these exact filenames:
- `sid-sriram.jpg` - For artist "Sid Sriram"
- `dhanush-dhee.jpg` - For artist "Dhanush, Dhee"
- `chinmayi.jpg` - For artist "Chinmayi"
- `javed-ali.jpg` - For artist "Javed Ali"
- `madhu-priya.jpg` - For artist "Madhu Priya"
- `anurag-mangli.jpg` - For artist "Anurag Kulkarni, Mangli"
- `armaan-malik.jpg` - For artist "Armaan Malik"
- `dhanush.jpg` - For artist "Dhanush"
- `shreya-ghoshal.jpg` - For artist "Shreya Ghoshal"
- `haricharan.jpg` - For artist "Haricharan"
- `anurag-kulkarni.jpg` - For artist "Anurag Kulkarni"
- `sid-chinmayi.jpg` - For artist "Sid Sriram, Chinmayi"
- `indravathi-chauhan.jpg` - For artist "Indravathi Chauhan"
- `mounika-yadav.jpg` - For artist "Mounika Yadav"

**Note:** You can use .jpg, .png, or .webp extensions. Just update the script accordingly.

### Step 3: Run the Update Script
Open a terminal in the backend folder and run:

```bash
cd backend
node scripts/addArtistImages.js
```

This will update all songs in your database with the new artist images.

### Step 4: Refresh Your Browser
After running the script, refresh your browser to see the real artist images!

## Alternative: Use External URLs

If you prefer to use images from the internet, you can update the script with direct URLs:

```javascript
const artistImages = {
  'Sid Sriram': 'https://example.com/sid-sriram.jpg',
  'Dhanush': 'https://example.com/dhanush.jpg',
  // ... etc
};
```

Then run the script as described in Step 3.

## Tips
- Use square images (1:1 aspect ratio) for best results
- Recommended size: 500x500 pixels or larger
- Keep file sizes reasonable (under 500KB per image)
- Artist images will be displayed in circular frames
