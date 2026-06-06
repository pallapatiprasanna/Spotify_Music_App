# Artist Images Setup

This guide explains how to add artist profile images to your existing songs.

## What's New

- Added `artistImage` field to Song model
- Created circular gradient profile images for all artists
- Updated frontend to display artist images in:
  - Home page (Popular Artists section)
  - Artist page (large profile photo)
  - Add Song form (upload artist photo)

## Run the Script

To add artist images to all existing songs in the database:

```bash
cd backend
node scripts/addArtistImages.js
```

The script will:
1. Connect to your MongoDB database
2. Find all songs
3. Add circular gradient profile images for each artist
4. Update the songs in the database

## Artist Images Included

The script includes profile images for:
- Sid Sriram (Green gradient)
- Dhanush (Blue gradient)
- Chinmayi (Purple gradient)
- Javed Ali (Orange gradient)
- Madhu Priya (Red gradient)
- Anurag Kulkarni, Mangli (Pink gradient)
- Armaan Malik (Cyan gradient)
- Dhanush (Purple gradient)
- Shreya Ghoshal (Pink gradient)
- Haricharan (Green gradient)
- Anurag Kulkarni (Orange gradient)
- Sid Sriram, Chinmayi (Teal gradient)

## Adding New Songs with Artist Images

When adding new songs through the "Add Song" form:
1. Upload the song cover image (album art)
2. Upload the artist photo (circular profile picture)
3. Fill in other song details
4. Submit the form

The artist image will be saved and displayed in the artist sections.

## Features

- Circular artist profile images in Popular Artists section
- Large artist photos on individual artist pages
- Fallback to song cover if no artist image available
- SVG gradient images for existing artists
- Support for uploading custom artist photos

## Notes

- Artist images are stored as data URIs (SVG) for existing songs
- New songs can have uploaded image files for artists
- Images are displayed in circular format for artist profiles
- Square format for song/album covers
