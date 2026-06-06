# Spotify Clone App

A full-stack Spotify-like music streaming application built with React, Node.js, Express, and MongoDB.

## Project Structure

```
├── backend/          # Node.js + Express backend
│   ├── models/       # MongoDB models
│   ├── routes/       # API routes
│   ├── middleware/   # Auth middleware
│   └── server.js     # Entry point
│
└── frontend/         # React frontend
    ├── public/
    └── src/
        ├── components/  # React components
        ├── App.js
        └── index.js
```

## Setup Instructions

### Backend Setup

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Make sure MongoDB is running locally

4. Start the backend server:
```bash
npm start
```

Backend will run on http://localhost:5000

### Frontend Setup

1. Open a new terminal and navigate to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React app:
```bash
npm start
```

Frontend will run on http://localhost:3000

## Features

- User authentication (Signup/Login)
- JWT-based authorization
- Protected routes
- Responsive Spotify-inspired UI
- Music library display
- Player controls

## Tech Stack

- Frontend: React, React Router, Axios
- Backend: Node.js, Express
- Database: MongoDB with Mongoose
- Authentication: JWT + bcrypt
