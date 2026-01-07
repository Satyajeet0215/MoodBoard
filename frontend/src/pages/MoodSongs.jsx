import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import SongCard from '../components/SongCard';

const defaultMoodConfig = {
  Happy: { color: 'from-yellow-400 to-orange-500', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-300', name: 'Happy' },
  Sad: { color: 'from-blue-400 to-indigo-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-300', name: 'Sad' },
  Calm: { color: 'from-green-400 to-teal-500', bgColor: 'bg-green-50', borderColor: 'border-green-300', name: 'Calm' },
  Energetic: { color: 'from-red-400 to-pink-600', bgColor: 'bg-red-50', borderColor: 'border-red-300', name: 'Energetic' },
  Romantic: { color: 'from-pink-400 to-rose-600', bgColor: 'bg-pink-50', borderColor: 'border-pink-300', name: 'Romantic' },
  Focused: { color: 'from-purple-400 to-violet-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-300', name: 'Focused' }
};

const MoodSongs = () => {
  const { mood } = useParams();
  const decodedMood = decodeURIComponent(mood);
  const navigate = useNavigate();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moodInfo, setMoodInfo] = useState(null);

  useEffect(() => {
    fetchMoodInfo();
    fetchSongs();
  }, [decodedMood]);

  const fetchMoodInfo = async () => {
    // Check if it's a default mood
    if (defaultMoodConfig[decodedMood]) {
      setMoodInfo(defaultMoodConfig[decodedMood]);
      return;
    }

    // Fetch custom mood info
    try {
      const response = await axios.get('http://localhost:5000/api/custom-moods', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const customMood = response.data.find(m => m.name === decodedMood);
      if (customMood) {
        setMoodInfo({
          name: customMood.name,
          color: `from-[${customMood.gradientFrom}] to-[${customMood.gradientTo}]`,
          bgColor: customMood.bgColor,
          borderColor: customMood.borderColor,
          gradientFrom: customMood.gradientFrom,
          gradientTo: customMood.gradientTo
        });
      } else {
        setMoodInfo(defaultMoodConfig.Focused);
      }
    } catch (error) {
      console.error('Error fetching custom mood:', error);
      setMoodInfo(defaultMoodConfig.Focused);
    }
  };

  const fetchSongs = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/songs/mood/${encodeURIComponent(decodedMood)}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setSongs(response.data);
    } catch (error) {
      console.error('Error fetching songs:', error);
      setSongs([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayCountUpdate = (songId, newCount) => {
    setSongs(songs.map(song => 
      song._id === songId ? { ...song, userPlayCount: newCount } : song
    ));
  };

  const handleSongDelete = (songId) => {
    setSongs(songs.filter(song => song._id !== songId));
  };

  if (!moodInfo) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center text-white text-xl py-12">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="mb-4 px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-gray-100 transition flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </button>
          
          <div className={`rounded-2xl shadow-xl overflow-hidden ${moodInfo.bgColor} border-2 ${moodInfo.borderColor}`}>
            <div 
              className={`h-32 bg-gradient-to-r ${moodInfo.color} flex items-center justify-center`}
              style={moodInfo.gradientFrom ? {
                background: `linear-gradient(to right, ${moodInfo.gradientFrom}, ${moodInfo.gradientTo})`
              } : {}}
            >
              <h1 className="text-4xl font-bold text-white">{moodInfo.name} Songs</h1>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center text-white text-xl py-12">
            Loading songs...
          </div>
        ) : songs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {songs.map((song) => (
              <SongCard
                key={song._id}
                song={song}
                onPlayCountUpdate={handlePlayCountUpdate}
                onDelete={handleSongDelete}
              />
            ))}
          </div>
        ) : (
          <div className="text-center text-white text-xl py-12">
            No songs found for {moodInfo.name} mood. Add some songs to get started!
          </div>
        )}
      </div>
    </div>
  );
};

export default MoodSongs;
