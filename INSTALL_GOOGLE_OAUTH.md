# Install Google OAuth - Complete Guide

## Step 1: Install Required Packages

### Backend
```bash
cd backend
npm install google-auth-library
```

### Frontend
```bash
cd frontend
npm install @react-oauth/google
```

## Step 2: Get Google Client ID

1. Go to https://console.cloud.google.com
2. Create a new project (or select existing)
3. Go to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth client ID"
5. Select "Web application"
6. Add these URLs:
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000`
7. Click "Create" and copy the Client ID

## Step 3: Update Configuration Files

### Update `backend/.env`
Add this line (replace with your actual Client ID):
```
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
```

### Update `frontend/src/components/Login.js`
Find this line (around line 7):
```javascript
const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
```

Replace with your actual Client ID:
```javascript
const GOOGLE_CLIENT_ID = 'your-actual-client-id.apps.googleusercontent.com';
```

## Step 4: Restart Both Servers

### Stop current servers (Ctrl+C in both terminals)

### Start Backend
```bash
cd backend
node server.js
```

### Start Frontend (in new terminal)
```bash
cd frontend
npm start
```

## Step 5: Test Google Login

1. Go to http://localhost:3000/login
2. Click "Continue with Google" button
3. Select your Google account
4. You'll be logged in automatically!

## Features

✅ One-click Google login
✅ Automatic account creation
✅ Profile picture from Google
✅ No password needed
✅ Secure JWT authentication

## Troubleshooting

**Error: "Invalid Client ID"**
- Make sure you copied the correct Client ID
- Check that it's added to both backend/.env and Login.js

**Error: "redirect_uri_mismatch"**
- Add `http://localhost:3000` to authorized redirect URIs in Google Console

**Button doesn't appear**
- Make sure packages are installed
- Check browser console for errors
- Restart both servers

## What Happens Behind the Scenes

1. User clicks Google button
2. Google popup opens for account selection
3. Google returns a credential token
4. Frontend sends token to backend
5. Backend verifies token with Google
6. Backend creates/finds user account
7. Backend returns JWT token
8. User is logged in!
