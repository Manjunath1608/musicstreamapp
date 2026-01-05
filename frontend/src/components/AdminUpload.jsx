import React, { useState, useEffect } from 'react';
import axios from 'axios';
// import './AdminUpload.css';

const AdminUpload = () => {
  const [uploadData, setUploadData] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    category: 'music',
    description: '',
    audioFile: null,
    coverImage: null
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [debugInfo, setDebugInfo] = useState('');

  // Try different API URLs - adjust based on your setup
  const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const API_URL = `${API_BASE}/api`;
  const uploadEndpoint = `${API_URL}/admin/upload`;
  
  // Test the API connection on component mount
  useEffect(() => {
    checkApiConnection();
  }, []);

  const checkApiConnection = async () => {
    try {
      const response = await axios.get(`${API_BASE}/health`);
      if (response.status === 200) {
        setDebugInfo(`✅ Connected to API at ${API_BASE}`);
      }
    } catch (error) {
      setDebugInfo(`❌ Cannot connect to API at ${API_BASE}`);
      console.error('API connection error:', error);
    }
  };

  const handleChange = (e) => {
    if (e.target.name === 'audioFile' || e.target.name === 'coverImage') {
      setUploadData({
        ...uploadData,
        [e.target.name]: e.target.files[0]
      });
    } else {
      setUploadData({
        ...uploadData,
        [e.target.name]: e.target.value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!uploadData.audioFile) {
      setMessage({ type: 'error', text: 'Please select an audio file' });
      return;
    }
    
    // Validation
    if (!uploadData.title.trim() || !uploadData.artist.trim() || !uploadData.genre.trim()) {
      setMessage({ type: 'error', text: 'Title, Artist, and Genre are required' });
      return;
    }
    
    // Validate file size
    if (uploadData.audioFile.size > 50 * 1024 * 1024) { // 50MB
      setMessage({ type: 'error', text: 'Audio file too large. Maximum size is 50MB.' });
      return;
    }
    
    if (uploadData.coverImage && uploadData.coverImage.size > 5 * 1024 * 1024) { // 5MB
      setMessage({ type: 'error', text: 'Cover image too large. Maximum size is 5MB.' });
      return;
    }
    
    const formData = new FormData();
    formData.append('title', uploadData.title);
    formData.append('artist', uploadData.artist);
    formData.append('album', uploadData.album || '');
    formData.append('genre', uploadData.genre);
    formData.append('category', uploadData.category);
    formData.append('description', uploadData.description || '');
    formData.append('audio', uploadData.audioFile);
    
    if (uploadData.coverImage) {
      formData.append('coverImage', uploadData.coverImage);
    }
    
    // Try multiple endpoint variations
    const endpoints = [
      '/admin/upload', 
      '/api/admin/upload',   
      '/upload',           
      '/tracks/upload'        
    ];
    
    // Add authorization token
    const token = localStorage.getItem('token');
    
    if (!token) {
      setMessage({ type: 'error', text: 'You must be logged in as admin to upload' });
      return;
    }
    
    setUploading(true);
    setUploadProgress(0);
    setMessage({ type: '', text: '' });
    
    let uploadSuccessful = false;
    let lastError = '';
    
    // Try different endpoints
    for (const endpoint of endpoints) {
      try {
        // const fullUrl = `${API_URL}${endpoint}`;
        const fullUrl = `${API_URL}/admin/upload`;
        console.log(`Trying endpoint: ${fullUrl}`);
        
        const response = await axios.post(fullUrl, formData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / (progressEvent.total || 1)
            );
            setUploadProgress(percentCompleted);
          }
        });
        
        setMessage({ 
          type: 'success', 
          text: response.data.message || 'Track uploaded successfully!' 
        });
        
        // Reset form
        setUploadData({
          title: '',
          artist: '',
          album: '',
          genre: '',
          category: 'music',
          description: '',
          audioFile: null,
          coverImage: null
        });
        
        // Reset file inputs
        const audioInput = document.getElementById('audioFile');
        const coverInput = document.getElementById('coverImage');
        if (audioInput) audioInput.value = '';
        if (coverInput) coverInput.value = '';
        
        uploadSuccessful = true;
        break;
        
      } catch (error) {
        lastError = error;
        console.log(`Endpoint ${endpoint} failed:`, error.response?.status || error.message);
      }
    }
    
    if (!uploadSuccessful) {
      console.error('All upload attempts failed:', lastError);
      
      let errorMessage = 'Upload failed. All endpoints failed. ';
      
      if (lastError.response) {
        errorMessage += `Last error: ${lastError.response.status} - ${lastError.response.data?.message || 'Unknown error'}`;
        
        if (lastError.response.status === 404) {
          errorMessage = 'Server error: 404 - Endpoint not found. ';
          errorMessage += 'Please check if the backend server is running and the endpoint is correct.';
          
          // Show troubleshooting tips
          setDebugInfo(prev => prev + '\n\n🔧 Troubleshooting:\n' +
            '1. Check if backend server is running\n' +
            '2. Verify the endpoint /tracks/upload exists\n' +
            '3. Check server logs for more details\n' +
            '4. Test with Postman or curl first\n' +
            `5. Current API URL: ${API_URL}`
          );
        }
      } else if (lastError.request) {
        errorMessage = 'No response from server. Please check:\n' +
          '1. Is the backend server running?\n' +
          `2. Can you access ${API_BASE} in your browser?\n` +
          '3. Check CORS settings on server';
      } else {
        errorMessage = `Upload error: ${lastError.message}`;
      }
      
      setMessage({ type: 'error', text: errorMessage });
    }
    
    setUploading(false);
  };

  const getFileSize = (file) => {
    if (!file) return '0 MB';
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    return `${sizeInMB} MB`;
  };

  const resetForm = () => {
    setUploadData({
      title: '',
      artist: '',
      album: '',
      genre: '',
      category: 'music',
      description: '',
      audioFile: null,
      coverImage: null
    });
    setMessage({ type: '', text: '' });
    const audioInput = document.getElementById('audioFile');
    const coverInput = document.getElementById('coverImage');
    if (audioInput) audioInput.value = '';
    if (coverInput) coverInput.value = '';
  };

  return (
    <div className="admin-upload">
      <div className="upload-header">
        <h2><i className="fas fa-cloud-upload-alt"></i> Upload New Audio</h2>
        <p className="upload-subtitle">Add new music or podcasts to your library</p>
      </div>
      
      {message.text && (
        <div className={`alert alert-${message.type} ${message.type === 'error' ? 'error-banner' : ''}`}>
          <div className="alert-content">
            <i className={`fas fa-${message.type === 'error' ? 'exclamation-circle' : 'check-circle'}`}></i>
            <span>{message.text}</span>
            {message.type === 'error' && (
              <button 
                className="close-alert" 
                onClick={() => setMessage({ type: '', text: '' })}
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        </div>
      )}
      
      {/* Debug Information */}
      <div className="debug-info">
        <details>
          <summary>Debug Information</summary>
          <pre>{debugInfo || 'No debug information available'}</pre>
          <p>API Base URL: {API_BASE}</p>
          <p>Full API URL: {API_URL}</p>
          <p>Token present: {localStorage.getItem('token') ? 'Yes' : 'No'}</p>
        </details>
      </div>
      
      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={uploadData.title}
                onChange={handleChange}
                placeholder="Enter track title"
                required
                disabled={uploading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="artist">Artist *</label>
              <input
                type="text"
                id="artist"
                name="artist"
                value={uploadData.artist}
                onChange={handleChange}
                placeholder="Enter artist name"
                required
                disabled={uploading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="album">Album</label>
              <input
                type="text"
                id="album"
                name="album"
                value={uploadData.album}
                onChange={handleChange}
                placeholder="Enter album name"
                disabled={uploading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="genre">Genre *</label>
              <select
                id="genre"
                name="genre"
                value={uploadData.genre}
                onChange={handleChange}
                required
                disabled={uploading}
              >
                <option value="">Select genre</option>
                <option value="pop">Pop</option>
                <option value="rock">Rock</option>
                <option value="hiphop">Hip Hop</option>
                <option value="electronic">Electronic</option>
                <option value="jazz">Jazz</option>
                <option value="classical">Classical</option>
                <option value="country">Country</option>
                <option value="rnb">R&B</option>
                <option value="podcast">Podcast</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={uploadData.category}
                onChange={handleChange}
                required
                disabled={uploading}
              >
                <option value="music">Music</option>
                <option value="podcast">Podcast</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="form-section">
          <h3>Description</h3>
          <div className="form-group full-width">
            <textarea
              id="description"
              name="description"
              value={uploadData.description}
              onChange={handleChange}
              placeholder="Enter track description (optional)"
              rows="3"
              disabled={uploading}
            />
          </div>
        </div>
        
        <div className="form-section">
          <h3>File Upload</h3>
          <div className="form-grid">
            <div className="form-group file-upload">
              <label htmlFor="audioFile">
                Audio File * 
                {uploadData.audioFile && (
                  <span className="file-size-indicator">{getFileSize(uploadData.audioFile)}</span>
                )}
              </label>
              <div className="file-input-wrapper">
                <input
                  type="file"
                  id="audioFile"
                  name="audioFile"
                  onChange={handleChange}
                  accept="audio/*,.mp3,.wav,.flac,.aac,.m4a"
                  required
                  disabled={uploading}
                />
                <div className="file-input-label">
                  {uploadData.audioFile ? (
                    <div className="file-info">
                      <i className="fas fa-music"></i>
                      <div>
                        <span className="file-name">{uploadData.audioFile.name}</span>
                        <span className="file-type">{uploadData.audioFile.type || 'audio file'}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="file-placeholder">
                      <i className="fas fa-cloud-upload-alt"></i>
                      <span>Choose audio file...</span>
                    </div>
                  )}
                </div>
              </div>
              <small className="hint">Supported: MP3, WAV, AAC, FLAC (Max 50MB)</small>
            </div>
            
            <div className="form-group file-upload">
              <label htmlFor="coverImage">
                Cover Image
                {uploadData.coverImage && (
                  <span className="file-size-indicator">{getFileSize(uploadData.coverImage)}</span>
                )}
              </label>
              <div className="file-input-wrapper">
                <input
                  type="file"
                  id="coverImage"
                  name="coverImage"
                  onChange={handleChange}
                  accept="image/*"
                  disabled={uploading}
                />
                <div className="file-input-label">
                  {uploadData.coverImage ? (
                    <div className="file-info">
                      <i className="fas fa-image"></i>
                      <div>
                        <span className="file-name">{uploadData.coverImage.name}</span>
                        <span className="file-type">{uploadData.coverImage.type || 'image file'}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="file-placeholder">
                      <i className="fas fa-cloud-upload-alt"></i>
                      <span>Choose cover image...</span>
                    </div>
                  )}
                </div>
              </div>
              <small className="hint">Optional: JPG, PNG, WebP (Max 5MB)</small>
            </div>
          </div>
        </div>
        
        {uploading && (
          <div className="upload-progress">
            <div className="progress-header">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p className="progress-note">Please don't close this window during upload</p>
          </div>
        )}
        
        <div className="form-actions">
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={uploading}
          >
            {uploading ? (
              <>
                <span className="spinner"></span>
                Uploading...
              </>
            ) : (
              <>
                <i className="fas fa-upload"></i>
                Upload Track
              </>
            )}
          </button>
          
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={resetForm}
            disabled={uploading}
          >
            <i className="fas fa-times"></i>
            Reset Form
          </button>
        </div>
      </form>
      
      {message.type === 'error' && message.text.includes('404') && (
        <div className="troubleshooting-section">
          <h4><i className="fas fa-wrench"></i> 404 Error Troubleshooting</h4>
          <div className="troubleshooting-steps">
            <div className="step">
              <span className="step-number">1</span>
              <div>
                <h5>Check Backend Server</h5>
                <p>Make sure your backend server is running. Try accessing {API_BASE} in your browser.</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <div>
                <h5>Verify Endpoint</h5>
                <p>Check if the endpoint <code>/api/tracks/upload</code> exists on your backend.</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <div>
                <h5>Check CORS</h5>
                <p>Ensure CORS is properly configured on your backend server.</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">4</span>
              <div>
                <h5>Test with Postman</h5>
                <p>Test the upload endpoint directly using Postman or curl first.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUpload;