# Quick Start Guide

## Prerequisites
- Node.js (v14+) installed
- MongoDB running locally or MongoDB Atlas account

## Step-by-Step Setup

### 1. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud) - update MONGODB_URI in backend/.env
```

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
Backend will run on http://localhost:5000

### 3. Frontend Setup (in a new terminal)
```bash
cd frontend
npm install
npm start
```
Frontend will open at http://localhost:3000

## Testing the Application

1. **Sign Up**: Create a new account
2. **Add Songs**: Click "Add Song" and fill in the form
   - Example YouTube URL: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
3. **Browse by Mood**: Click on any mood card to filter songs
4. **Play Songs**: Click "Play on YouTube" to open the song and track play count

## Sample Data

You can add songs with these moods:
- Happy
- Sad
- Calm
- Energetic
- Romantic
- Focused

## Troubleshooting

**Backend won't start:**
- Check if MongoDB is running
- Verify PORT 5000 is not in use
- Check backend/.env file exists

**Frontend won't start:**
- Make sure backend is running first
- Check if PORT 3000 is available
- Try deleting node_modules and reinstalling

**API calls failing:**
- Verify backend is running on port 5000
- Check browser console for CORS errors
- Ensure you're logged in (token in localStorage)

