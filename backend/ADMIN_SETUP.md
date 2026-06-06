# Admin Setup Guide

## Making a User an Admin

By default, all new users are created with the 'user' role. To grant admin privileges:

### Method 1: Using the Script (Recommended)

1. Navigate to the backend folder:
```bash
cd backend
```

2. Run the makeAdmin script with the user's email:
```bash
node scripts/makeAdmin.js user@example.com
```

### Method 2: Using MongoDB Directly

1. Connect to your MongoDB database
2. Find the user and update their role:
```javascript
db.users.updateOne(
  { email: "user@example.com" },
  { $set: { role: "admin" } }
)
```

### Method 3: Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to your database
3. Navigate to the 'users' collection
4. Find the user by email
5. Edit the document and change `role` from "user" to "admin"
6. Save the changes

## Admin Privileges

Admins can:
- Add new songs to the library
- Delete songs from the library
- Upload song cover images
- All regular user features

Regular users can:
- View all songs
- Play music
- Manage their profile
- Upload profile pictures

## Security Notes

- Admin privileges should only be granted to trusted users
- The first user should be made admin manually after signup
- Consider implementing a super admin role for production environments
