# Google OAuth Setup Guide - COMPLETE FIX

## ⚠️ Current Error
**"Access blocked: Authorization Error - The OAuth client was not found. Error 401: invalid_client"**

This means your Google Cloud Console OAuth client is not properly configured.

## 🔧 COMPLETE FIX - Follow These Steps Exactly

### Step 1: Go to Google Cloud Console
Open: https://console.cloud.google.com

### Step 2: Create or Select Project
- Click the project dropdown at the top
- Either select your existing project OR click "New Project"
- If creating new: Name it "Spotify Clone" and click "Create"

### Step 3: Configure OAuth Consent Screen (REQUIRED!)
1. In left menu: "APIs & Services" > "OAuth consent screen"
2. Select **"External"** user type
3. Click **"Create"**
4. Fill in App Information:
   - **App name**: Spotify Clone
   - **User support email**: Select your email from dropdown
   - **App logo**: Skip (optional)
   - **App domain**: Leave blank
   - **Authorized domains**: Leave blank
   - **Developer contact information**: Enter your email
5. Click **"Save and Continue"**
6. **Scopes page**: Click **"Save and Continue"** (skip adding scopes)
7. **Test users page**: 
   - Click **"Add Users"**
   - Enter your email address (the one you'll use to login)
   - Click **"Add"**
   - Click **"Save and Continue"**
8. **Summary page**: Click **"Back to Dashboard"**

### Step 4: Create OAuth Client ID
1. In left menu: "APIs & Services" > "Credentials"
2. Click **"+ Create Credentials"** at the top
3. Select **"OAuth client ID"**
4. Application type: Select **"Web application"**
5. Name: **"Spotify Clone Web Client"**
6. **Authorized JavaScript origins**:
   - Click **"+ Add URI"**
   - Enter: `http://localhost:3000`
7. **Authorized redirect URIs**:
   - Click **"+ Add URI"**
   - Enter: `http://localhost:3000`
8. Click **"Create"**
9. A popup appears with your credentials
10. **COPY THE CLIENT ID** (it looks like: `203480168848-xxxxxxxxxx.apps.googleusercontent.com`)

### Step 5: Update Backend Configuration
Open `backend/.env` and update the GOOGLE_CLIENT_ID line with your NEW Client ID:
```
GOOGLE_CLIENT_ID=YOUR_NEW_CLIENT_ID_HERE.apps.googleusercontent.com
```

### Step 6: Update Frontend Configuration
Open `frontend/src/components/Login.js` and find line 7:
```javascript
const GOOGLE_CLIENT_ID = 'YOUR_NEW_CLIENT_ID_HERE.apps.googleusercontent.com';
```
Replace with your actual Client ID.

### Step 7: Restart Both Servers

**Stop current servers** (press Ctrl+C in both terminal windows)

**Start Backend:**
```bash
cd backend
node server.js
```

**Start Frontend** (in a new terminal):
```bash
cd frontend
npm start
```

### Step 8: Test Google Login
1. Open browser: http://localhost:3000/login
2. Click **"Continue with Google"** button
3. Select your Google account (must be the test user you added)
4. You should be logged in successfully!

## 🐛 Troubleshooting

### Error: "redirect_uri_mismatch"
**Fix**: Make sure you added `http://localhost:3000` to BOTH:
- Authorized JavaScript origins
- Authorized redirect URIs

### Error: "Access blocked: This app's request is invalid"
**Fix**: Complete the OAuth consent screen configuration (Step 3)

### Error: "Access blocked: [your-app] has not completed the Google verification process"
**Fix**: Add your email as a test user in OAuth consent screen

### Google button doesn't appear
**Fix**: 
1. Clear browser cache (Ctrl+Shift+Delete)
2. Check browser console (F12) for errors
3. Make sure both servers are running
4. Verify packages are installed: `npm list @react-oauth/google` in frontend folder

### Error: "Invalid Client ID"
**Fix**: 
1. Double-check you copied the ENTIRE Client ID
2. Make sure there are no extra spaces
3. Verify it's updated in BOTH backend/.env AND Login.js

## ✅ What Should Happen

When working correctly:
1. Login page shows blue "Continue with Google" button
2. Clicking it opens Google account selection popup
3. After selecting account, you're redirected back and logged in
4. Your Google profile picture is used as avatar
5. No password needed!

## 📝 Important Notes

- The Client ID you provided (`203480168848-mpliul7k215391aia3i32m13u6aocjd8.apps.googleusercontent.com`) might not be properly configured in Google Cloud Console
- You may need to create a NEW OAuth client ID following the steps above
- Make sure to add yourself as a test user
- The app must be in "Testing" mode (not "Production") to work with test users

## 🎯 Quick Checklist

Before testing, verify:
- [ ] OAuth consent screen is configured
- [ ] Your email is added as a test user
- [ ] OAuth client ID is created
- [ ] `http://localhost:3000` is in authorized origins
- [ ] `http://localhost:3000` is in authorized redirect URIs
- [ ] Client ID is updated in backend/.env
- [ ] Client ID is updated in Login.js
- [ ] Both servers are restarted
- [ ] Packages are installed (@react-oauth/google and google-auth-library)
