import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaUpload, FaMusic, FaImage, FaLock } from 'react-icons/fa';

const AdminUpload = () => {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);

  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">
          <FaLock />
        </div>
        <h2 className="text-2xl font-bold mb-2">Admin Access Required</h2>
        <p className="text-gray-400 mb-6">You need admin privileges to access this page</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Upload Track</h1>
      
      <div className="bg-gray-800 rounded-2xl p-8">
        <form className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Track Title
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Enter track title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Artist
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Enter artist name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Album (Optional)
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="Enter album name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Genre
              </label>
              <select className="input-field">
                <option value="">Select genre</option>
                <option value="Pop">Pop</option>
                <option value="Rock">Rock</option>
                <option value="Hip Hop">Hip Hop</option>
                <option value="Jazz">Jazz</option>
                <option value="Electronic">Electronic</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Duration (seconds)
              </label>
              <input
                type="number"
                className="input-field"
                placeholder="180"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Audio File
            </label>
            <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-green-500 transition">
              <FaMusic className="text-4xl text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">Drag & drop audio file here</p>
              <p className="text-sm text-gray-500 mb-4">or</p>
              <button
                type="button"
                className="btn-secondary"
              >
                Browse Files
              </button>
              <p className="text-xs text-gray-500 mt-2">MP3, WAV, OGG supported (max 50MB)</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cover Image (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-green-500 transition">
              <FaImage className="text-4xl text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">Drag & drop image here</p>
              <p className="text-sm text-gray-500 mb-4">or</p>
              <button
                type="button"
                className="btn-secondary"
              >
                Browse Images
              </button>
              <p className="text-xs text-gray-500 mt-2">JPG, PNG, WebP supported (max 5MB)</p>
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary flex items-center justify-center gap-2"
          >
            <FaUpload /> Upload Track
          </button>
        </form>
      </div>

      <div className="mt-8 text-center text-gray-500">
        <p>Note: This is a demo admin panel. Full upload functionality requires backend setup.</p>
      </div>
    </div>
  );
};

export default AdminUpload;
