import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const defaultMoods = [
  { name: 'Happy', color: 'from-yellow-400 to-orange-500', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-300' },
  { name: 'Sad', color: 'from-blue-400 to-indigo-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-300' },
  { name: 'Calm', color: 'from-green-400 to-teal-500', bgColor: 'bg-green-50', borderColor: 'border-green-300' },
  { name: 'Energetic', color: 'from-red-400 to-pink-600', bgColor: 'bg-red-50', borderColor: 'border-red-300' },
  { name: 'Romantic', color: 'from-pink-400 to-rose-600', bgColor: 'bg-pink-50', borderColor: 'border-pink-300' },
  { name: 'Focused', color: 'from-purple-400 to-violet-600', bgColor: 'bg-purple-50', borderColor: 'border-purple-300' }
];

const Home = () => {
  const navigate = useNavigate();
  const [customMoods, setCustomMoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingMoodId, setDeletingMoodId] = useState(null);

  useEffect(() => {
    fetchCustomMoods();
  }, []);

  const fetchCustomMoods = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/custom-moods', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setCustomMoods(response.data);
    } catch (error) {
      console.error('Error fetching custom moods:', error);
      setCustomMoods([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMoodClick = (moodName) => {
    navigate(`/mood/${encodeURIComponent(moodName)}`);
  };

  const handleDeleteMood = async (moodId, moodName, e) => {
    e.stopPropagation(); // Prevent triggering the mood click
    
    if (!window.confirm(`Are you sure you want to delete the "${moodName}" mood?\n\nSongs under this mood will be moved to "Other" mood.`)) {
      return;
    }

    setDeletingMoodId(moodId);
    try {
      await axios.delete(`http://localhost:5000/api/custom-moods/${moodId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      // Remove the mood from the list
      setCustomMoods(customMoods.filter(mood => mood._id !== moodId));
    } catch (error) {
      console.error('Error deleting custom mood:', error);
      alert(error.response?.data?.message || 'Failed to delete custom mood');
    } finally {
      setDeletingMoodId(null);
    }
  };

  const MoodCard = ({ mood, isCustom = false, moodId = null }) => {
    const gradientStyle = isCustom 
      ? { background: `linear-gradient(to right, ${mood.gradientFrom}, ${mood.gradientTo})` }
      : {};

    return (
      <div
        onClick={() => handleMoodClick(mood.name)}
        className={`relative overflow-hidden rounded-2xl shadow-xl cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl ${mood.bgColor} border-2 ${mood.borderColor}`}
      >
        <div 
          className={`h-32 flex items-center justify-center ${!isCustom ? `bg-gradient-to-r ${mood.color}` : ''}`}
          style={gradientStyle}
        >
          <h2 className="text-3xl font-bold text-white">{mood.name}</h2>
          {isCustom && (
            <>
              <span className="absolute top-2 right-2 bg-white bg-opacity-30 text-white px-2 py-1 rounded text-xs font-semibold">
                Custom
              </span>
              <button
                onClick={(e) => handleDeleteMood(moodId, mood.name, e)}
                disabled={deletingMoodId === moodId}
                className="absolute top-2 left-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full transition disabled:opacity-50 disabled:cursor-not-allowed"
                title="Delete custom mood"
              >
                {deletingMoodId === moodId ? (
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                )}
              </button>
            </>
          )}
        </div>
        <div className="p-4">
          <p className="text-gray-600 text-center">
            Click to view {mood.name.toLowerCase()} songs
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white text-center flex-1">
            Choose Your Mood
          </h1>
          <button
            onClick={() => navigate('/create-mood')}
            className="px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-gray-100 transition font-semibold"
          >
            + Create Custom Mood
          </button>
        </div>

        {/* Default Moods Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Default Moods</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {defaultMoods.map((mood) => (
              <MoodCard key={mood.name} mood={mood} isCustom={false} />
            ))}
          </div>
        </div>

        {/* Custom Moods Section */}
        {loading ? (
          <div className="text-center text-white text-xl py-12">
            Loading custom moods...
          </div>
        ) : customMoods.length > 0 ? (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">Your Custom Moods</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {customMoods.map((mood) => (
                <MoodCard 
                  key={mood._id} 
                  mood={{
                    name: mood.name,
                    gradientFrom: mood.gradientFrom,
                    gradientTo: mood.gradientTo,
                    bgColor: mood.bgColor,
                    borderColor: mood.borderColor
                  }} 
                  isCustom={true}
                  moodId={mood._id}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">Your Custom Moods</h2>
            <div className="bg-white bg-opacity-10 rounded-2xl p-8 text-center">
              <p className="text-white text-lg mb-4">You haven't created any custom moods yet.</p>
              <p className="text-white text-sm mb-6">Create your first custom mood to organize your music in a unique way!</p>
              <button
                onClick={() => navigate('/create-mood')}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold"
              >
                Create Your First Custom Mood
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
