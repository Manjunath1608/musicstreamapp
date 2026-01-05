import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(query);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Search</h1>
      
      <div className="max-w-2xl mx-auto mb-12">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for music, artists, albums..."
            className="w-full px-6 py-4 pl-14 bg-gray-800 rounded-full text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          <FaSearch className="absolute left-5 top-5 text-gray-400 text-xl" />
        </div>
      </div>

      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-bold mb-2">Search Feature</h2>
        <p className="text-gray-400 mb-6">Search functionality will be implemented soon</p>
        {query && (
          <p className="text-lg">
            You searched for: <span className="text-green-400">"{query}"</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default Search;
