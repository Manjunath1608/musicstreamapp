import axios from 'axios';

const BASE_URL = 'https://musicbrainz.org/ws/2';
const COVER_ART_ARCHIVE_URL = 'https://coverartarchive.org';

// Caching implementation
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper function to check cache
const getFromCache = (key) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

// Helper function to set cache
const setToCache = (key, data) => {
  cache.set(key, { data, timestamp: Date.now() });
};

// Clear expired cache entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      cache.delete(key);
    }
  }
}, 60000); // Clean up every minute

// Search for artists with caching
export const searchArtists = async (query, limit = 10) => {
  const cacheKey = `artists:${query}:${limit}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await axios.get(`${BASE_URL}/artist`, {
      params: {
        query: query,
        fmt: 'json',
        limit: limit
      },
      headers: {
        'User-Agent': 'YourMusicApp/1.0 (your-email@example.com)'
      }
    });
    const data = response.data.artists || [];
    setToCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error searching artists:', error);
    return [];
  }
};

// Search for releases (albums) with caching
export const searchReleases = async (query, limit = 10) => {
  const cacheKey = `releases:${query}:${limit}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await axios.get(`${BASE_URL}/release`, {
      params: {
        query: query,
        fmt: 'json',
        limit: limit,
        inc: 'artist-credits+recordings'
      },
      headers: {
        'User-Agent': 'YourMusicApp/1.0 (your-email@example.com)'
      }
    });
    const data = response.data.releases || [];
    setToCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error searching releases:', error);
    return [];
  }
};

// Search for recordings (tracks) with caching
export const searchRecordings = async (query, limit = 20) => {
  const cacheKey = `recordings:${query}:${limit}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await axios.get(`${BASE_URL}/recording`, {
      params: {
        query: query,
        fmt: 'json',
        limit: limit,
        inc: 'artist-credits+releases'
      },
      headers: {
        'User-Agent': 'YourMusicApp/1.0 (your-email@example.com)'
      }
    });
    const data = response.data.recordings || [];
    setToCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error searching recordings:', error);
    return [];
  }
};

// Get release details with cover art and caching
export const getReleaseDetails = async (releaseId) => {
  const cacheKey = `release:${releaseId}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await axios.get(`${BASE_URL}/release/${releaseId}`, {
      params: {
        fmt: 'json',
        inc: 'artist-credits+recordings+media+genres+tags'
      },
      headers: {
        'User-Agent': 'YourMusicApp/1.0 (your-email@example.com)'
      }
    });
    
    // Try to get cover art
    let coverArt = null;
    try {
      const coverResponse = await axios.get(
        `${COVER_ART_ARCHIVE_URL}/release/${releaseId}/front`,
        { 
          headers: { 'User-Agent': 'YourMusicApp/1.0 (your-email@example.com)' },
          timeout: 3000 // Shorter timeout for cover art
        }
      );
      if (coverResponse.data && coverResponse.data.images) {
        coverArt = coverResponse.data.images[0]?.thumbnails?.small || 
                   coverResponse.data.images[0]?.thumbnails?.large || 
                   coverResponse.data.images[0]?.image;
      }
    } catch (coverError) {
      console.log('No cover art found for release:', releaseId);
    }
    
    const result = {
      ...response.data,
      coverArt
    };
    
    setToCache(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error getting release details:', error);
    return null;
  }
};

// Get artist details with caching
export const getArtistDetails = async (artistId) => {
  const cacheKey = `artist:${artistId}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await axios.get(`${BASE_URL}/artist/${artistId}`, {
      params: {
        fmt: 'json',
        inc: 'releases+recordings+genres+tags+url-rels'
      },
      headers: {
        'User-Agent': 'YourMusicApp/1.0 (your-email@example.com)'
      }
    });
    const data = response.data;
    setToCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error getting artist details:', error);
    return null;
  }
};

// Get artist's releases with caching
export const getArtistReleases = async (artistId, type = 'album', limit = 50) => {
  const cacheKey = `artistReleases:${artistId}:${type}:${limit}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await axios.get(`${BASE_URL}/release`, {
      params: {
        artist: artistId,
        type: type,
        fmt: 'json',
        limit: limit,
        inc: 'artist-credits+recordings'
      },
      headers: {
        'User-Agent': 'YourMusicApp/1.0 (your-email@example.com)'
      }
    });
    const data = response.data.releases || [];
    setToCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error getting artist releases:', error);
    return [];
  }
};

// Utility function to clear cache (optional)
export const clearMusicBrainzCache = () => {
  cache.clear();
};

// Utility function to get cache statistics (for debugging)
export const getCacheStats = () => {
  return {
    size: cache.size,
    entries: Array.from(cache.entries()).map(([key, value]) => ({
      key,
      age: Date.now() - value.timestamp,
      hasData: !!value.data
    }))
  };
};