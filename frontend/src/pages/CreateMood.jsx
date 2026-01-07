import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const predefinedColors = [
  { name: 'Purple', gradientFrom: '#8B5CF6', gradientTo: '#7C3AED', bgColor: 'bg-purple-50', borderColor: 'border-purple-300', tagColor: 'bg-purple-400' },
  { name: 'Blue', gradientFrom: '#3B82F6', gradientTo: '#2563EB', bgColor: 'bg-blue-50', borderColor: 'border-blue-300', tagColor: 'bg-blue-400' },
  { name: 'Green', gradientFrom: '#10B981', gradientTo: '#059669', bgColor: 'bg-green-50', borderColor: 'border-green-300', tagColor: 'bg-green-400' },
  { name: 'Orange', gradientFrom: '#F59E0B', gradientTo: '#D97706', bgColor: 'bg-orange-50', borderColor: 'border-orange-300', tagColor: 'bg-orange-400' },
  { name: 'Pink', gradientFrom: '#EC4899', gradientTo: '#DB2777', bgColor: 'bg-pink-50', borderColor: 'border-pink-300', tagColor: 'bg-pink-400' },
  { name: 'Indigo', gradientFrom: '#6366F1', gradientTo: '#4F46E5', bgColor: 'bg-indigo-50', borderColor: 'border-indigo-300', tagColor: 'bg-indigo-400' },
  { name: 'Teal', gradientFrom: '#14B8A6', gradientTo: '#0D9488', bgColor: 'bg-teal-50', borderColor: 'border-teal-300', tagColor: 'bg-teal-400' },
  { name: 'Red', gradientFrom: '#EF4444', gradientTo: '#DC2626', bgColor: 'bg-red-50', borderColor: 'border-red-300', tagColor: 'bg-red-400' },
];

const CreateMood = () => {
  const [formData, setFormData] = useState({
    name: '',
    gradientFrom: '#8B5CF6',
    gradientTo: '#7C3AED',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-300',
    tagColor: 'bg-purple-400'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const handleColorSelect = (color) => {
    setFormData({
      ...formData,
      gradientFrom: color.gradientFrom,
      gradientTo: color.gradientTo,
      bgColor: color.bgColor,
      borderColor: color.borderColor,
      tagColor: color.tagColor
    });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Mood name is required';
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
      const response = await axios.post('http://localhost:5000/api/custom-moods', {
        name: formData.name,
        color: formData.gradientFrom,
        gradientFrom: formData.gradientFrom,
        gradientTo: formData.gradientTo,
        bgColor: formData.bgColor,
        borderColor: formData.borderColor,
        tagColor: formData.tagColor
      });
      navigate('/');
    } catch (error) {
      console.error('Error creating custom mood:', error);
      console.error('Error response:', error.response);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create custom mood. Please check your connection and try again.';
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900">
              Create Custom Mood
            </h2>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.submit && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                {errors.submit}
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Mood Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="e.g., Nostalgic, Motivated, Chill"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Choose Color Theme *
              </label>
              <div className="grid grid-cols-4 gap-4">
                {predefinedColors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => handleColorSelect(color)}
                    className={`relative h-20 rounded-lg border-2 transition transform hover:scale-105 ${
                      formData.gradientFrom === color.gradientFrom
                        ? 'border-gray-800 ring-2 ring-purple-500'
                        : 'border-gray-300'
                    }`}
                    style={{
                      background: `linear-gradient(to right, ${color.gradientFrom}, ${color.gradientTo})`
                    }}
                  >
                    {formData.gradientFrom === color.gradientFrom && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                    <span className="absolute bottom-1 left-1 right-1 text-xs text-white font-semibold bg-black bg-opacity-30 rounded px-1">
                      {color.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Preview:</p>
              <div
                className="h-24 rounded-lg flex items-center justify-center"
                style={{
                  background: `linear-gradient(to right, ${formData.gradientFrom}, ${formData.gradientTo})`
                }}
              >
                <span className="text-white text-xl font-bold">
                  {formData.name || 'Mood Name'}
                </span>
              </div>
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
                {loading ? 'Creating...' : 'Create Mood'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateMood;

