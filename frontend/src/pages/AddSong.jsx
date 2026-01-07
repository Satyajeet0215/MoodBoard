import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const defaultMoods = ['Happy', 'Sad', 'Calm', 'Energetic', 'Romantic', 'Focused'];

const AddSong = () => {
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    mood: '',
    youtubeUrl: '',
    notes: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [sourceType, setSourceType] = useState('youtube'); // 'youtube' or 'local'
  const [selectedFile, setSelectedFile] = useState(null);
  const [customMoods, setCustomMoods] = useState([]);
  const navigate = useNavigate();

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
    }
  };

  const allMoods = [...defaultMoods, ...customMoods.map(m => m.name)];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/flac', 'audio/aac', 'audio/x-ms-wma'];
      const allowedExtensions = ['.mp3', '.m4a', '.wav', '.ogg', '.flac', '.aac', '.wma'];
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        setErrors({ file: 'Please select a valid audio file (mp3, m4a, wav, ogg, flac, aac, wma)' });
        setSelectedFile(null);
        return;
      }

      // Check file size (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        setErrors({ file: 'File size must be less than 50MB' });
        setSelectedFile(null);
        return;
      }

      setSelectedFile(file);
      setErrors({ ...errors, file: '' });
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.artist.trim()) {
      newErrors.artist = 'Artist is required';
    }

    if (!formData.mood) {
      newErrors.mood = 'Please select a mood';
    }

    if (sourceType === 'youtube') {
      if (!formData.youtubeUrl.trim()) {
        newErrors.youtubeUrl = 'YouTube URL is required';
      } else {
        const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/;
        if (!youtubeRegex.test(formData.youtubeUrl)) {
          newErrors.youtubeUrl = 'Please enter a valid YouTube URL';
        }
      }
    } else {
      if (!selectedFile) {
        newErrors.file = 'Please select an audio file';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('artist', formData.artist);
      submitData.append('mood', formData.mood);
      submitData.append('notes', formData.notes || '');
      submitData.append('isLocalFile', sourceType === 'local' ? 'true' : 'false');
      
      if (sourceType === 'youtube') {
        submitData.append('youtubeUrl', formData.youtubeUrl);
      } else {
        submitData.append('audioFile', selectedFile);
      }

      await axios.post('http://localhost:5000/api/songs', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      navigate('/');
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Failed to add song' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            Add New Song
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.submit && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {errors.submit}
              </div>
            )}

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Song Title *
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  errors.title ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter song title"
              />
              {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="artist" className="block text-sm font-medium text-gray-700 mb-2">
                Artist *
              </label>
              <input
                id="artist"
                name="artist"
                type="text"
                value={formData.artist}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  errors.artist ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter artist name"
              />
              {errors.artist && <p className="mt-1 text-sm text-red-600">{errors.artist}</p>}
            </div>

            <div>
              <label htmlFor="mood" className="block text-sm font-medium text-gray-700 mb-2">
                Mood *
              </label>
              <select
                id="mood"
                name="mood"
                value={formData.mood}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  errors.mood ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select a mood</option>
                {allMoods.map((mood) => (
                  <option key={mood} value={mood}>
                    {mood}
                  </option>
                ))}
              </select>
              {errors.mood && <p className="mt-1 text-sm text-red-600">{errors.mood}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source Type *
              </label>
              <div className="flex space-x-4 mb-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="sourceType"
                    value="youtube"
                    checked={sourceType === 'youtube'}
                    onChange={(e) => {
                      setSourceType(e.target.value);
                      setSelectedFile(null);
                      setErrors({ ...errors, youtubeUrl: '', file: '' });
                    }}
                    className="mr-2"
                  />
                  <span>YouTube URL</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="sourceType"
                    value="local"
                    checked={sourceType === 'local'}
                    onChange={(e) => {
                      setSourceType(e.target.value);
                      setFormData({ ...formData, youtubeUrl: '' });
                      setErrors({ ...errors, youtubeUrl: '', file: '' });
                    }}
                    className="mr-2"
                  />
                  <span>Import from Device</span>
                </label>
              </div>

              {sourceType === 'youtube' ? (
                <div>
                  <label htmlFor="youtubeUrl" className="block text-sm font-medium text-gray-700 mb-2">
                    YouTube URL *
                  </label>
                  <input
                    id="youtubeUrl"
                    name="youtubeUrl"
                    type="url"
                    value={formData.youtubeUrl}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                      errors.youtubeUrl ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                  {errors.youtubeUrl && <p className="mt-1 text-sm text-red-600">{errors.youtubeUrl}</p>}
                </div>
              ) : (
                <div>
                  <label htmlFor="audioFile" className="block text-sm font-medium text-gray-700 mb-2">
                    Audio File *
                  </label>
                  <div className="flex items-center space-x-4">
                    <label className="flex-1 cursor-pointer">
                      <div className={`px-4 py-2 border-2 border-dashed rounded-lg text-center transition ${
                        errors.file ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-purple-400 hover:bg-purple-50'
                      }`}>
                        {selectedFile ? (
                          <div className="text-sm">
                            <p className="text-green-600 font-medium">✓ {selectedFile.name}</p>
                            <p className="text-gray-500 text-xs mt-1">
                              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                          </div>
                        ) : (
                          <div>
                            <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                            <p className="mt-2 text-sm text-gray-600">
                              Click to upload or drag and drop
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              MP3, M4A, WAV, OGG, FLAC, AAC, WMA (Max 50MB)
                            </p>
                          </div>
                        )}
                      </div>
                      <input
                        id="audioFile"
                        name="audioFile"
                        type="file"
                        accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac,.aac,.wma"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {errors.file && <p className="mt-1 text-sm text-red-600">{errors.file}</p>}
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setErrors({ ...errors, file: '' });
                      }}
                      className="mt-2 text-sm text-red-600 hover:text-red-700"
                    >
                      Remove file
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows="4"
                value={formData.notes}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Add any notes about this song..."
              />
            </div>

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add Song'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddSong;
