# musicstreamapp

# User Features
 -User Authentication - Sign up, login, and logout
 -Music Library - Browse and search music tracks
 -Audio Player - Play, pause, seek, and volume control
 -Playlist Management - Create, edit, and delete playlists
 -Track Organization - Categorize music by genre
 -Responsive Design - Works on desktop and mobile devices

# Admin Features
 -Upload System - Upload audio files with metadata
 -Track Management - Add/edit/delete tracks
 -Content Management - Manage artists, albums, genres

# Project Structure

music_stream_app/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Request handlers
│   │   ├── middlewares/     # Custom middlewares
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Helper functions
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Server entry point
│   ├── uploads/             # Uploaded files (dev)
│   ├── .env                 # Environment variables
│   └── package.json
│
└── frontend/
    ├── public/              # Static files
    ├── src/
    │   ├── components/      # Reusable UI components
    │   │   └── Player/      # Audio player components
    │   ├── context/         # React context providers
    │   ├── pages/           # Page components
    │   ├── services/        # API service functions
    │   ├── utils/           # Utility functions
    │   ├── App.jsx          # Main app component
    │   └── index.js         # Entry point
    ├── tailwind.config.js   # Tailwind configuration
    └── package.json


#  Installation & Setup
 # Prerequisites
  -Node.js (v14 or higher)
  -npm or yarn
  -Supabase account (free tier available)
 
 # Backend Setup
  -cd backend
  -npm install
  *Configure environment variables
  -cp .env.example .env

 # Frontend Setup
  -cd frontend
  -npm install
  *Configure environment variables
  -cp .env.example .env

# Run the Application
 # Backend (Terminal 1):
  -cd backend
  -npm run dev

  # Frontend (Terminal 2):
   -cd frontend
   -npm start   
















  
