# Moodboard Music 🎵

A full-stack MERN application for creating mood-based music playlists. Users can organize their favorite songs by mood and track their listening habits.

## Features

- **User Authentication**: Signup and login with JWT tokens
- **Mood-Based Organization**: 6 mood categories (Happy, Sad, Calm, Energetic, Romantic, Focused)
- **Song Management**: Add, view, and organize songs by mood
- **Play Tracking**: Track how many times you've played each song
- **YouTube Integration**: Direct links to YouTube videos with thumbnails
- **Responsive Design**: Beautiful UI with Tailwind CSS

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React.js
- React Router
- Axios for API calls
- Tailwind CSS for styling

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory (or update the existing one):
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/moodboard-music
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

4. Make sure MongoDB is running on your system.

5. Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create a new user account
- `POST /api/auth/login` - Login with email and password

### Songs
- `GET /api/songs` - Get all songs for the logged-in user
- `GET /api/songs/mood/:mood` - Get songs filtered by mood
- `POST /api/songs` - Add a new song
- `PATCH /api/songs/:id/play` - Increment play count
- `DELETE /api/songs/:id` - Delete a song

## Project Structure

```
MoodBoard Music/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Song.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── songs.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
└── README.md
```

## Usage

1. Start MongoDB
2. Start the backend server
3. Start the frontend development server
4. Open `http://localhost:3000` in your browser
5. Sign up for a new account or login
6. Add songs and organize them by mood!

## Notes

- Each user can only see and manage their own songs
- YouTube thumbnails are automatically extracted from YouTube URLs
- Play counts are tracked per user
- The app uses JWT tokens stored in localStorage for authentication

## Future Enhancements

- YouTube API integration for fetching real view counts
- Playlist creation and sharing
- Search functionality
- Song recommendations
- Social features

