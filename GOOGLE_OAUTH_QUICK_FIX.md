# Google OAuth - Quick Fix Guide

## The Problem
Error: "Access blocked: Authorization Error - The OAuth client was not found. Error 401: invalid_client"

## The Solution (5 Minutes)

### 1. Open Google Cloud Console
https://console.cloud.google.com

### 2. Configure OAuth Consent Screen
- Left menu: "APIs & Services" > "OAuth consent screen"
- Select "External" > Create
- Fill in app name and your email
- Save and Continue through all steps
- **IMPORTANT**: Add your email as a test user!

### 3. Create New OAuth Client
- Left menu: "APIs & Services" > "Credentials"
- Create Credentials > OAuth client ID
- Type: Web application
- Add these URIs:
  - Authorized JavaScript origins: `http://localhost:3000`
  - Authorized redirect URIs: `http://localhost:3000`
- Click Create
- **COPY THE NEW CLIENT ID**

### 4. Update Your Code
**backend/.env** (line 4):
```
GOOGLE_CLIENT_ID=YOUR_NEW_CLIENT_ID.apps.googleusercontent.com
```

**frontend/src/components/Login.js** (line 7):
```javascript
const GOOGLE_CLIENT_ID = 'YOUR_NEW_CLIENT_ID.apps.googleusercontent.com';
```

### 5. Restart Servers
```bash
# Stop both servers (Ctrl+C)

# Terminal 1 - Backend
cd backend
node server.js

# Terminal 2 - Frontend
cd frontend
npm start
```

### 6. Test
- Go to http://localhost:3000/login
- Click "Continue with Google"
- Select your account
- Done! ✅

## Why This Happens
The Client ID `203480168848-mpliul7k215391aia3i32m13u6aocjd8.apps.googleusercontent.com` either:
1. Doesn't exist in your Google Cloud Console
2. Isn't properly configured
3. Belongs to a different project

Creating a new one with proper configuration fixes it!

## Need More Help?
See GOOGLE_OAUTH_SETUP.md for detailed step-by-step instructions with screenshots descriptions.
