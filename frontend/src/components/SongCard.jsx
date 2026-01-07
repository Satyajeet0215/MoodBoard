import React, { useState, useEffect } from 'react';
import axios from 'axios';

const defaultMoodColors = {
  Happy: { bg: 'bg-yellow-50', border: 'border-yellow-300', tag: 'bg-yellow-400' },
  Sad: { bg: 'bg-blue-50', border: 'border-blue-300', tag: 'bg-blue-400' },
  Calm: { bg: 'bg-green-50', border: 'border-green-300', tag: 'bg-green-400' },
  Energetic: { bg: 'bg-red-50', border: 'border-red-300', tag: 'bg-red-400' },
  Romantic: { bg: 'bg-pink-50', border: 'border-pink-300', tag: 'bg-pink-400' },
  Focused: { bg: 'bg-purple-50', border: 'border-purple-300', tag: 'bg-purple-400' }
};

// Helper function to extract YouTube video ID
const getYouTubeVideoId = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const SongCard = ({ song, onPlayCountUpdate, onDelete }) => {
  const [playCount, setPlayCount] = useState(song.userPlayCount);
  const [showPlayer, setShowPlayer] = useState(false);
  const [playerMode, setPlayerMode] = useState('video'); // 'video' or 'audio'
  const [isDeleting, setIsDeleting] = useState(false);
  const [moodColor, setMoodColor] = useState(defaultMoodColors[song.mood] || defaultMoodColors.Focused);

  useEffect(() => {
    // Fetch custom mood colors if it's a custom mood
    if (song.isCustomMood && song.customMoodId) {
      fetchCustomMoodColors();
    } else {
      setMoodColor(defaultMoodColors[song.mood] || defaultMoodColors.Focused);
    }
  }, [song.isCustomMood, song.customMoodId, song.mood]);

  const fetchCustomMoodColors = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/custom-moods/${song.customMoodId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const customMood = response.data;
      setMoodColor({
        bg: customMood.bgColor,
        border: customMood.borderColor,
        tag: customMood.tagColor
      });
    } catch (error) {
      console.error('Error fetching custom mood colors:', error);
      setMoodColor(defaultMoodColors.Focused);
    }
  };

  const videoId = getYouTubeVideoId(song.youtubeUrl);
  const embedUrl = videoId 
    ? `https://www.youtube.com/embed/${videoId}${playerMode === 'audio' ? '?modestbranding=1&rel=0&autoplay=1&controls=1&showinfo=0' : '?modestbranding=1&rel=0&autoplay=1'}`
    : null;

  const handlePlayOnPage = async () => {
    if (song.isLocalFile) {
      // For local files, just show the player
      try {
        const response = await axios.patch(`http://localhost:5000/api/songs/${song._id}/play`, {}, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        setPlayCount(response.data.userPlayCount);
        if (onPlayCountUpdate) {
          onPlayCountUpdate(song._id, response.data.userPlayCount);
        }
        setShowPlayer(true);
      } catch (error) {
        console.error('Error updating play count:', error);
      }
    } else {
      // For YouTube videos
      if (!videoId) {
        alert('Invalid YouTube URL');
        return;
      }
      
      try {
        const response = await axios.patch(`http://localhost:5000/api/songs/${song._id}/play`, {}, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        setPlayCount(response.data.userPlayCount);
        if (onPlayCountUpdate) {
          onPlayCountUpdate(song._id, response.data.userPlayCount);
        }
        setShowPlayer(true);
      } catch (error) {
        console.error('Error updating play count:', error);
      }
    }
  };

  const handlePlayOnYouTube = async () => {
    if (song.isLocalFile) {
      // For local files, download or open in new tab
      try {
        const response = await axios.patch(`http://localhost:5000/api/songs/${song._id}/play`, {}, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        setPlayCount(response.data.userPlayCount);
        if (onPlayCountUpdate) {
          onPlayCountUpdate(song._id, response.data.userPlayCount);
        }
        // Open file in new tab
        window.open(`http://localhost:5000${song.filePath}`, '_blank');
      } catch (error) {
        console.error('Error updating play count:', error);
      }
    } else {
      // For YouTube videos
      try {
        const response = await axios.patch(`http://localhost:5000/api/songs/${song._id}/play`, {}, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        setPlayCount(response.data.userPlayCount);
        if (onPlayCountUpdate) {
          onPlayCountUpdate(song._id, response.data.userPlayCount);
        }
        window.open(song.youtubeUrl, '_blank');
      } catch (error) {
        console.error('Error updating play count:', error);
      }
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${song.title}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await axios.delete(`http://localhost:5000/api/songs/${song._id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (onDelete) {
        onDelete(song._id);
      }
    } catch (error) {
      console.error('Error deleting song:', error);
      alert('Failed to delete song');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={`rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl ${moodColor.bg} border-2 ${moodColor.border}`}>
      {showPlayer ? (
        song.isLocalFile ? (
          // Local file player
          <div className="relative">
            <div className="bg-gray-900 p-4">
              <audio
                controls
                autoPlay
                className="w-full"
                onPlay={async () => {
                  try {
                    const response = await axios.patch(`http://localhost:5000/api/songs/${song._id}/play`, {}, {
                      headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                      }
                    });
                    setPlayCount(response.data.userPlayCount);
                    if (onPlayCountUpdate) {
                      onPlayCountUpdate(song._id, response.data.userPlayCount);
                    }
                  } catch (error) {
                    console.error('Error updating play count:', error);
                  }
                }}
              >
                <source src={`http://localhost:5000${song.filePath}`} type="audio/mpeg" />
                <source src={`http://localhost:5000${song.filePath}`} type="audio/mp4" />
                <source src={`http://localhost:5000${song.filePath}`} type="audio/wav" />
                Your browser does not support the audio element.
              </audio>
            </div>
            <div className="p-2 bg-gray-100 flex items-center justify-end">
              <button
                onClick={() => setShowPlayer(false)}
                className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition"
              >
                Close Player
              </button>
            </div>
          </div>
        ) : embedUrl ? (
          // YouTube player
          <div className="relative">
            <div className={playerMode === 'audio' ? 'h-24' : 'aspect-video'}>
              <iframe
                key={`${videoId}-${playerMode}`}
                width="100%"
                height={playerMode === 'audio' ? '96' : '100%'}
                src={embedUrl}
                title={song.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              ></iframe>
            </div>
            <div className="p-2 bg-gray-100 flex items-center justify-between">
              <div className="flex space-x-2">
                <button
                  onClick={() => setPlayerMode(playerMode === 'video' ? 'audio' : 'video')}
                  className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 transition"
                >
                  {playerMode === 'video' ? '🎵 Audio Mode' : '📹 Video Mode'}
                </button>
              </div>
              <button
                onClick={() => {
                  setShowPlayer(false);
                  setPlayerMode('video'); // Reset to video mode when closing
                }}
                className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition"
              >
                Close Player
              </button>
            </div>
          </div>
        ) : null
      ) : (
        <>
          {(song.thumbnail || song.isLocalFile) && (
            <div className="relative h-48 overflow-hidden bg-gradient-to-br from-purple-400 to-pink-500">
              {song.thumbnail && !song.isLocalFile ? (
                <img
                  src={song.thumbnail}
                  alt={song.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=No+Thumbnail';
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <svg className="w-20 h-20 text-white opacity-80" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                  </svg>
                </div>
              )}
              <div className="absolute top-2 right-2">
                <span className={`${moodColor.tag} text-white px-3 py-1 rounded-full text-sm font-semibold`}>
                  {song.mood}
                </span>
              </div>
              {song.isLocalFile && (
                <div className="absolute top-2 left-2">
                  <span className="bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold">
                    📁 Local File
                  </span>
                </div>
              )}
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="absolute bottom-2 left-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition disabled:opacity-50"
                title="Delete song"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </>
      )}
      
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-800 mb-1">{song.title}</h3>
        <p className="text-gray-600 mb-3">by {song.artist}</p>
        
        {song.notes && (
          <p className="text-gray-700 text-sm mb-4 line-clamp-2">{song.notes}</p>
        )}

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
              </svg>
              <span>{song.youtubeViews.toLocaleString()} views</span>
            </div>
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span>{playCount} plays</span>
            </div>
          </div>
        </div>

        {!showPlayer && (
          <div className="space-y-2">
            <button
              onClick={handlePlayOnPage}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
              Play on Page
            </button>
            <button
              onClick={handlePlayOnYouTube}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center justify-center"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                {song.isLocalFile ? (
                  <path d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" />
                ) : (
                  <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                )}
              </svg>
              {song.isLocalFile ? 'Open File' : 'Open on YouTube'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SongCard;
