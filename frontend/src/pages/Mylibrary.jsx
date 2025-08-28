import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Heart, Star, BookOpen, Grid3X3, List, Trash2, 
  Search, TrendingUp, Zap, ShoppingBag, Calendar
} from 'lucide-react';

const Mylibrary = () => {
  const [favorites, setFavorites] = useState([]);
  const [purchasedBooks, setPurchasedBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('recent');
  const [activeTab, setActiveTab] = useState('favorites'); // New state for tabs
  const [showCartSuccess, setShowCartSuccess] = useState(null);

  useEffect(() => {
    const loadLibraryData = async () => {
      try {
        setIsLoading(true);
        
        // Load favorites
        const favRes = await axios.get("http://localhost:3000/api/user/favorites", { 
          withCredentials: true 
        });
        if (favRes.data?.success) {
          setFavorites(favRes.data.favorites || []);
        }

        // Load purchased books
        const purchaseRes = await axios.get("http://localhost:3000/api/user/purchases", { 
          withCredentials: true 
        });
        if (purchaseRes.data?.success) {
          // Flatten purchased books for display
          const allPurchasedBooks = purchaseRes.data.purchases.flatMap(purchase => 
            purchase.books.map(item => ({
              ...item.book,
              quantity: item.quantity,
              purchasePrice: item.price,
              purchaseDate: purchase.purchaseDate
            }))
          );
          setPurchasedBooks(allPurchasedBooks);
        }
      } catch (error) {
        console.error('Error loading library data:', error);
        if (error.response?.status === 401) {
          window.location.href = '/login';
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadLibraryData();
  }, []);

  const removeFromFavorites = async (bookId) => {
    try {
      await axios.delete(`http://localhost:3000/api/user/favorites/${bookId}`, { 
        withCredentials: true 
      });
      setFavorites(prev => prev.filter(book => book._id !== bookId));
    } catch (error) {
      console.error('Error removing favorite:', error);
      alert('Failed to remove from favorites. Please try again.');
    }
  };

  const addToCart = async (bookId) => {
    try {
      await axios.post(`http://localhost:3000/api/user/cart/${bookId}`, 
        { quantity: 1 }, 
        { withCredentials: true }
      );
      
      setShowCartSuccess(bookId);
      setTimeout(() => {
        setShowCartSuccess(null);
      }, 5000);
      
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add book to cart. Please try again.');
    }
  };

  // Get current books based on active tab
  const currentBooks = activeTab === 'favorites' ? favorites : purchasedBooks;
  
  const filteredBooks = currentBooks.filter(book =>
    book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.authorName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedBooks = [...filteredBooks].sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        if (activeTab === 'purchased') {
          return new Date(b.purchaseDate) - new Date(a.purchaseDate);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'author':
        return a.authorName.localeCompare(b.authorName);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      default:
        return 0;
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading your library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      
      {/* SUCCESS MESSAGE */}
      {showCartSuccess && (
        <div className="fixed top-4 right-4 bg-green-500 text-white p-4 rounded-2xl shadow-2xl z-50 flex items-center space-x-3 animate-pulse">
          <div className="flex-1">
            <p className="font-semibold">✅ Book added to cart successfully!</p>
            <p className="text-sm text-green-100">Ready to checkout?</p>
          </div>
          <div className="flex space-x-2">
            <a
              href="/cart"
              className="px-4 py-2 bg-white text-green-500 rounded-full text-sm font-medium hover:bg-gray-100 transition-all duration-300"
            >
              View Cart
            </a>
            <button
              onClick={() => setShowCartSuccess(null)}
              className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded-full text-sm font-medium transition-all duration-300"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-800/20 to-pink-800/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
              My Library
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Your personal collection of favorite and purchased books.
            </p>

            {/* Search */}
            <div className="max-w-2xl mx-auto relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-hover:text-purple-400 transition-colors duration-300" />
              <input
                type="text"
                placeholder="Search your library..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm border border-purple-500/30 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 text-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs and Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/50 rounded-2xl p-1 flex">
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'favorites' 
                  ? 'bg-purple-500 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Heart className="w-5 h-5" />
              <span>Favorites ({favorites.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('purchased')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'purchased' 
                  ? 'bg-purple-500 text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Purchased ({purchasedBooks.length})</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              {activeTab === 'favorites' ? 'My Favorites' : 'Books Bought'}
            </h2>
            <p className="text-gray-400">
              {sortedBooks.length} book{sortedBooks.length !== 1 ? 's' : ''} in this section
            </p>
          </div>

          {/* View controls */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-slate-800/50 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-all duration-300 ${
                  viewMode === 'grid' ? 'bg-purple-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-all duration-300 ${
                  viewMode === 'list' ? 'bg-purple-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-800/50 border border-purple-500/30 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <option value="recent">
                {activeTab === 'purchased' ? 'Recently Purchased' : 'Recently Added'}
              </option>
              <option value="title">Title A-Z</option>
              <option value="author">Author A-Z</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Books Grid/List */}
        <div
          className={`grid gap-6 ${
            viewMode === 'grid'
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid-cols-1'
          }`}
        >
          {/* Empty State */}
          {sortedBooks.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-16">
              <div className="text-center">
                {activeTab === 'favorites' ? (
                  <Heart className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                ) : (
                  <ShoppingBag className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                )}
                <h3 className="text-2xl font-bold text-white mb-2">
                  {searchQuery ? 'No matches found' : 
                   activeTab === 'favorites' ? 'No favorites yet' : 'No purchases yet'}
                </h3>
                <p className="text-gray-400 mb-6">
                  {searchQuery ? 'Try searching with different keywords.' :
                   activeTab === 'favorites' 
                     ? 'Start adding books to your favorites from the search page!' 
                     : 'Purchase some books to see them here!'}
                </p>
                {!searchQuery && (
                  <a
                    href="/search"
                    className="inline-block px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full font-medium transition-all duration-300 hover:scale-105"
                  >
                    Browse Books
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Book Cards */}
          {sortedBooks.map((book) => (
            <div
              key={book._id}
              className={`group bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-300 hover:scale-105 ${
                viewMode === 'list' ? 'flex items-center space-x-6 p-6' : 'p-6'
              }`}
            >
              {/* Book Cover */}
              <div
                className={`relative ${
                  viewMode === 'list' ? 'w-24 h-32 flex-shrink-0' : 'w-full h-64 mb-4'
                }`}
              >
                <img
                  src={book.coverImageUrl 
                    ? `http://localhost:3000${book.coverImageUrl}`
                    : 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop'
                  }
                  alt={book.title}
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop';
                  }}
                  className="w-full h-full object-cover rounded-lg"
                />

                {activeTab === 'purchased' && (
                  <div className="absolute top-2 left-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                    <ShoppingBag className="w-3 h-3 mr-1" />
                    Owned
                  </div>
                )}

                {book.trending && (
                  <div className="absolute top-2 right-2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Trending
                  </div>
                )}
              </div>

              {/* Book Details */}
              <div className={viewMode === 'list' ? 'flex-1' : ''}>
                <h3 className="text-white font-semibold mb-1 group-hover:text-purple-300 transition-colors duration-300">
                  {book.title}
                </h3>
                <p className="text-gray-400 text-sm mb-2">by {book.authorName}</p>

                <div className="flex items-center mb-3">
                  <div className="flex items-center mr-4">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-white text-sm ml-1">{book.rating || 'N/A'}</span>
                  </div>
                  <span className="text-gray-400 text-sm">({book.reviews || 0} reviews)</span>
                </div>

                {activeTab === 'purchased' && book.purchaseDate && (
                  <div className="flex items-center mb-3 text-green-400 text-sm">
                    <Calendar className="w-4 h-4 mr-1" />
                    Purchased: {new Date(book.purchaseDate).toLocaleDateString()}
                  </div>
                )}

                <div className={`flex items-center justify-between ${viewMode === 'list' ? 'mt-4' : ''}`}>
                  <span className="text-2xl font-bold text-purple-400">
                    ${activeTab === 'purchased' ? book.purchasePrice : book.price}
                  </span>
                  
                  <div className="flex space-x-2">
                    {activeTab === 'favorites' && (
                      <button
                        onClick={() => removeFromFavorites(book._id)}
                        className="p-2 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-white transition-all duration-300"
                        title="Remove from Favorites"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    
                    {activeTab === 'purchased' ? (
                      <button 
                        className="px-4 py-2 bg-green-500/20 text-green-400 rounded-full font-medium cursor-default"
                      >
                        Purchased ✓
                      </button>
                    ) : (
                      <button 
                        onClick={() => addToCart(book._id)}
                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full font-medium transition-all duration-300 hover:scale-105"
                      >
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Mylibrary;
