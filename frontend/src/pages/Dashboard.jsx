import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const moodColors = {
  Happy: { color: '#FBBF24', gradient: ['#FCD34D', '#F59E0B'] },
  Sad: { color: '#60A5FA', gradient: ['#93C5FD', '#3B82F6'] },
  Calm: { color: '#34D399', gradient: ['#6EE7B7', '#10B981'] },
  Energetic: { color: '#F87171', gradient: ['#FCA5A5', '#EF4444'] },
  Romantic: { color: '#F472B6', gradient: ['#F9A8D4', '#EC4899'] },
  Focused: { color: '#A78BFA', gradient: ['#C4B5FD', '#8B5CF6'] }
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('bar'); // 'bar' or 'pie'
  const [customMoods, setCustomMoods] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCustomMoods();
    fetchAnalytics();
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
    }
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Not authenticated. Please login again.');
        setLoading(false);
        return;
      }

      const response = await axios.get('http://localhost:5000/api/analytics/today', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      console.log('Analytics data:', response.data);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      console.error('Error response:', error.response);
      if (error.response) {
        setError(error.response.data?.message || `Error: ${error.response.status} ${error.response.statusText}`);
      } else if (error.request) {
        setError('Unable to connect to server. Please check if the backend is running.');
      } else {
        setError(error.message || 'Failed to load analytics');
      }
    } finally {
      setLoading(false);
    }
  };

  const getMoodColor = (moodName) => {
    // Check if it's a custom mood
    const customMood = customMoods.find(m => m.name === moodName);
    if (customMood) {
      return customMood.color || '#8B5CF6';
    }
    return moodColors[moodName]?.color || '#8B5CF6';
  };

  const getMoodGradient = (moodName) => {
    // Check if it's a custom mood
    const customMood = customMoods.find(m => m.name === moodName);
    if (customMood) {
      return [customMood.gradientFrom, customMood.gradientTo];
    }
    return moodColors[moodName]?.gradient || ['#8B5CF6', '#7C3AED'];
  };

  const prepareChartData = () => {
    if (!analytics || !analytics.moodStats) return [];
    
    return analytics.moodStats
      .filter(mood => mood.plays > 0)
      .map(mood => ({
        name: mood.name,
        plays: mood.plays,
        songs: mood.songCount,
        color: getMoodColor(mood.name)
      }));
  };

  const chartData = prepareChartData();
  const hasData = chartData.length > 0;

  if (loading) {
    return (
      <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-white text-xl py-12">
            Loading analytics...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
          <button
            onClick={fetchAnalytics}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Mood Analytics Dashboard</h1>
            <p className="text-white text-opacity-80">Your listening patterns and mood insights for today</p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Dominant Mood Box */}
        {analytics?.dominantMood && (
          <div className="mb-8">
            <div 
              className="rounded-2xl shadow-2xl p-8 text-center border-4"
              style={{
                background: `linear-gradient(135deg, ${getMoodGradient(analytics.dominantMood)[0]}, ${getMoodGradient(analytics.dominantMood)[1]})`,
                borderColor: getMoodColor(analytics.dominantMood)
              }}
            >
              <h2 className="text-3xl font-bold text-white mb-2">
                Your overall mood today seems to be:
              </h2>
              <div className="text-5xl font-extrabold text-white mt-4">
                {analytics.dominantMood}
              </div>
              <p className="text-white text-opacity-90 mt-4 text-lg">
                {analytics.totalPlays} total plays across {analytics.totalSongs} songs
              </p>
            </div>
          </div>
        )}

        {!analytics?.dominantMood && analytics && (
          <div className="mb-8">
            <div className="bg-white bg-opacity-10 rounded-2xl shadow-xl p-8 text-center border-2 border-white border-opacity-20">
              <p className="text-white text-xl">
                Start listening to songs to see your mood analytics!
              </p>
              <button
                onClick={() => navigate('/')}
                className="mt-4 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold"
              >
                Browse Moods
              </button>
            </div>
          </div>
        )}

        {/* Chart Section */}
        {hasData ? (
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Mood Distribution</h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => setChartType('bar')}
                  className={`px-4 py-2 rounded-lg transition ${
                    chartType === 'bar'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Bar Chart
                </button>
                <button
                  onClick={() => setChartType('pie')}
                  className={`px-4 py-2 rounded-lg transition ${
                    chartType === 'pie'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Pie Chart
                </button>
              </div>
            </div>

            <div className="h-96">
              {chartType === 'bar' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fill: '#6B7280', fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar 
                      dataKey="plays" 
                      name="Plays"
                      radius={[8, 8, 0, 0]}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="plays"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        ) : analytics ? (
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
            <p className="text-gray-600 text-lg">
              No listening data available yet. Play some songs to see your mood analytics!
            </p>
          </div>
        ) : null}

        {/* Stats Grid */}
        {hasData && analytics && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-gray-600 text-sm font-semibold mb-2">Total Plays Today</h3>
              <p className="text-3xl font-bold text-purple-600">{analytics.totalPlays}</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-gray-600 text-sm font-semibold mb-2">Total Songs</h3>
              <p className="text-3xl font-bold text-purple-600">{analytics.totalSongs}</p>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-gray-600 text-sm font-semibold mb-2">Active Moods</h3>
              <p className="text-3xl font-bold text-purple-600">{chartData.length}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
