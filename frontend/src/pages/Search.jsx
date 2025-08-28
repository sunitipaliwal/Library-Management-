// BrowsePage.jsx (a.k.a. Search.jsx)
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  BookOpen, Search, Filter, Grid3X3, List, Star, Eye, Heart,
  Clock, TrendingUp, Award, Zap, Globe, Users, Brain, Palette,
  Music, Gamepad2, Coffee, Briefcase, Lightbulb
} from 'lucide-react';

const BrowsePage = () => {
  /* ---------------------- original component state ---------------------- */
  const [searchQuery,       setSearchQuery]       = useState('');
  const [selectedCategory,  setSelectedCategory]  = useState('all');
  const [viewMode,          setViewMode]          = useState('grid');
  const [sortBy,            setSortBy]            = useState('popular');
  const [showCartSuccess, setShowCartSuccess] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  /* ------------ holds books that come from MongoDB ----------- */
  const [books, setBooks] = useState([]);
  const [myFavIds, setMyFavIds] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const resultsRef = useRef(null);

  /* ------------------------- category buttons --------------------------- */
  const categories = [
    { id: 'all',       name: 'All Categories',     icon: Globe,    count: 0, color: 'from-purple-500 to-pink-500' },
    { id: 'fiction',   name: 'Fiction',            icon: BookOpen, count: 0,  color: 'from-blue-500 to-cyan-500' },
    { id: 'mystery',   name: 'Mystery & Thriller', icon: Eye,      count: 0,  color: 'from-red-500 to-orange-500' },
    { id: 'romance',   name: 'Romance',            icon: Heart,    count: 0,  color: 'from-pink-500 to-rose-500' },
    { id: 'scifi',     name: 'Sci-Fi & Fantasy',   icon: Zap,      count: 0,  color: 'from-indigo-500 to-purple-500' },
    { id: 'history',   name: 'History',            icon: Clock,    count: 0,  color: 'from-amber-500 to-yellow-500' },
    { id: 'biography', name: 'Biography',          icon: Users,    count: 0,  color: 'from-green-500 to-emerald-500' },
    { id: 'selfhelp',  name: 'Self-Help',          icon: Lightbulb,count: 0,  color: 'from-teal-500 to-cyan-500' },
    { id: 'business',  name: 'Business',           icon: Briefcase,count: 0,  color: 'from-slate-500 to-gray-500' },
    { id: 'psychology',name: 'Psychology',         icon: Brain,    count: 0,  color: 'from-violet-500 to-purple-500' },
    { id: 'art',       name: 'Art & Design',       icon: Palette,  count: 0,  color: 'from-orange-500 to-red-500' },
    { id: 'music',     name: 'Music',              icon: Music,    count: 0,   color: 'from-cyan-500 to-blue-500' },
    { id: 'gaming',    name: 'Gaming',             icon: Gamepad2, count: 0,   color: 'from-lime-500 to-green-500' },
    { id: 'cooking',   name: 'Cooking',            icon: Coffee,   count: 0,  color: 'from-yellow-500 to-orange-500' }
  ];

  /* ---------------------------------------------------------------------- */
  /*   1. fetch books from backend once (on mount)                           */
  /* ---------------------------------------------------------------------- */
 useEffect(() => {
  const fetchFromDB = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('http://localhost:3000/api/books/books', {
        params: { page: 1, limit: 500 },
        withCredentials: true
      });

      const transformed = res.data.books.map(b => ({
        id: b._id,
        title: b.title,
        author: b.authorName,
        category: (b.genre || '').toLowerCase(),
        rating: b.rating ?? 0,
        reviews: b.reviews ?? 0,
        price: b.price,
        image: b.coverImageUrl
                  ? `http://localhost:3000${b.coverImageUrl}`
                  : 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop',
        trending: b.trending ?? false,
        newRelease: b.newRelease ?? false
      }));

      setBooks(transformed);
    } catch (err) {
      console.error('Could not load books from server:', err);
    } finally {
      setIsLoading(false);
    }
  };

  fetchFromDB();
}, [refreshTrigger]); // Add refreshTrigger dependency

// Add a function to trigger refresh (you can call this from outside)
window.refreshBrowsePage = () => {
  setRefreshTrigger(prev => prev + 1);
};

  // Load user favorites
  useEffect(() => {
    const loadFavs = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/user/favorites", { withCredentials: true });
        if (res.data?.success) {
          const ids = new Set((res.data.favorites || []).map(b => String(b._id)));
          setMyFavIds(ids);
        }
      } catch (e) {
        // not logged in or error — ignore silently
      }
    };
    loadFavs();
  }, []);

  // Update category counts based on actual books
  const categoriesWithCounts = React.useMemo(() => {
    return categories.map(cat => {
      if (cat.id === 'all') {
        return { ...cat, count: books.length };
      }
      const count = books.filter(book => book.category === cat.id).length;
      return { ...cat, count };
    });
  }, [books, categories]);

  const isFav = (bookId) => myFavIds.has(String(bookId));

  const toggleFavorite = async (bookId) => {
    try {
      if (isFav(bookId)) {
        await axios.delete(`http://localhost:3000/api/user/favorites/${bookId}`, { withCredentials: true });
        setMyFavIds(prev => {
          const next = new Set(prev);
          next.delete(String(bookId));
          return next;
        });
      } else {
        await axios.post(`http://localhost:3000/api/user/favorites/${bookId}`, {}, { withCredentials: true });
        setMyFavIds(prev => {
          const next = new Set(prev);
          next.add(String(bookId));
          return next;
        });
      }
    } catch (e) {
      alert("Please log in to favorite books.");
    }
  };

  // Replace your existing addToCart function with this:
const addToCart = async (bookId) => {
  try {
    await axios.post(`http://localhost:3000/api/user/cart/${bookId}`, 
      { quantity: 1 }, 
      { withCredentials: true }
    );
    
    // Show success message instead of alert
    setShowCartSuccess(bookId);
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      setShowCartSuccess(null);
    }, 5000);
    
  } catch (error) {
    console.error('Error adding to cart:', error);
    if (error.response?.status === 401) {
      alert('Please log in to add books to cart.');
    } else {
      alert('Failed to add book to cart. Please try again.');
    }
  }
};
  /* ----------------------------- filtering ------------------------------ */
  const filteredBooks = books.filter(b => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'all' || b.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  /* ------------------------------ sorting ------------------------------- */
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    switch (sortBy) {
      case 'popular':    return b.reviews - a.reviews;
      case 'rating':     return b.rating  - a.rating;
      case 'price-low':  return a.price   - b.price;
      case 'price-high': return b.price   - a.price;
      case 'newest':     return b.newRelease - a.newRelease;
      default:           return 0;
    }
  });

  // Enhanced auto-scroll with debounce
  useEffect(() => {
    // Only scroll if there's a search query and user has stopped typing
    if (searchQuery.trim() !== '' && resultsRef.current) {
      // Debounce the scroll - wait 800ms after user stops typing
      const timeoutId = setTimeout(() => {
        resultsRef.current.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 800); // Wait 800ms after user stops typing

      // Clear timeout if user continues typing
      return () => clearTimeout(timeoutId);
    }
  }, [searchQuery, sortedBooks]);

  /* ---------------------------------------------------------------------- */
  /*   Loading state                                                        */
  /* ---------------------------------------------------------------------- */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">

       {/* SUCCESS MESSAGE - Add this right here */}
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


      {/* ------------------------------ HERO ------------------------------ */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-800/20 to-pink-800/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
              Browse Our Collection
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Discover thousands of books across every genre. From bestsellers to hidden gems, find your next great read.
            </p>

            {/* -------------------------- SEARCH --------------------------- */}
            <div className="max-w-2xl mx-auto relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-hover:text-purple-400 transition-colors duration-300" />
              <input
                type="text"
                placeholder="Search for author or by book name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm border border-purple-500/30 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent transition-all duration-300 hover:bg-white/20 text-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* -------------------------- CATEGORY GRID ------------------------- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-white">Categories</h2>

          {/* View-mode toggle + sort */}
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
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        {/* CATEGORY BUTTONS */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4 mb-12">
          {categoriesWithCounts.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`group relative p-6 rounded-2xl backdrop-blur-sm transition-all duration-300 hover:scale-105 cursor-pointer ${
                  selectedCategory === cat.id ? 'bg-purple-500/30 ring-2 ring-purple-400' : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${cat.color} p-3 mx-auto mb-3 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-full h-full text-white" />
                </div>
                <h3 className="text-white font-medium text-sm mb-1 group-hover:text-purple-300 transition-colors duration-300">
                  {cat.name}
                </h3>
                <p className="text-gray-400 text-xs">{cat.count} books</p>
              </button>
            );
          })}
        </div>

        {/* ------------------------------ BOOKS ----------------------------- */}
        <div ref={resultsRef} className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">
              {selectedCategory === 'all'
                ? 'All Books'
                : categoriesWithCounts.find((c) => c.id === selectedCategory)?.name}
            </h2>
            <p className="text-gray-400">
              {searchQuery.trim() !== '' 
                ? `${sortedBooks.length} books found for "${searchQuery}"` 
                : `${sortedBooks.length} books found`
              }
            </p>
          </div>
        </div>

        {/* GRID or LIST */}
        <div
          className={`grid gap-6 ${
            viewMode === 'grid'
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
              : 'grid-cols-1'
          }`}
        >
          {/* No Results Message */}
          {sortedBooks.length === 0 && !isLoading && (
            <div className="col-span-full flex flex-col items-center justify-center py-16">
              <div className="text-center">
                <BookOpen className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">
                  {searchQuery.trim() !== '' ? 'Book Not Found' : 'No Books Available'}
                </h3>
                <p className="text-gray-400 mb-4">
                  {searchQuery.trim() !== '' ? (
                    <>Sorry, we couldn't find any books matching "<span className="text-purple-400 font-semibold">{searchQuery}</span>"</>
                  ) : (
                    'No books have been added to this category yet.'
                  )}
                </p>
                <p className="text-gray-500 text-sm mb-6">
                  {searchQuery.trim() !== '' ? 
                    'Try searching with different keywords or browse our categories above.' :
                    'Check back later or try a different category.'
                  }
                </p>
                {searchQuery.trim() !== '' && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full font-medium transition-all duration-300 hover:scale-105"
                  >
                    Clear Search
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Book Cards */}
          {sortedBooks.map((book) => (
            <div
              key={book.id}
              className={`group bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-300 hover:scale-105 cursor-pointer ${
                viewMode === 'list' ? 'flex items-center space-x-6 p-6' : 'p-6'
              }`}
            >
              {/* cover */}
              <div
                className={`relative ${
                  viewMode === 'list' ? 'w-24 h-32 flex-shrink-0' : 'w-full h-64 mb-4'
                }`}
              >
                <img
                  src={book.image}
                  alt={book.title}
                  onError={(e) => {
                    e.target.src =
                      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop';
                  }}
                  className="w-full h-full object-cover rounded-lg"
                />

                {book.trending && (
                  <div className="absolute top-2 left-2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Trending
                  </div>
                )}
                {book.newRelease && (
                  <div className="absolute top-2 left-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
                    <Zap className="w-3 h-3 mr-1" />
                    New
                  </div>
                )}
              </div>

              {/* details */}
              <div className={viewMode === 'list' ? 'flex-1' : ''}>
                <h3 className="text-white font-semibold mb-1 group-hover:text-purple-300 transition-colors duration-300">
                  {book.title}
                </h3>
                <p className="text-gray-400 text-sm mb-2">by {book.author}</p>

                <div className="flex items-center mb-3">
                  <div className="flex items-center mr-4">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-white text-sm ml-1">{book.rating}</span>
                  </div>
                  <span className="text-gray-400 text-sm">({book.reviews} reviews)</span>
                </div>

                <div
                  className={`flex items-center justify-between ${viewMode === 'list' ? 'mt-4' : ''}`}
                >
                  <span className="text-2xl font-bold text-purple-400">${book.price}</span>
                  <div className="flex space-x-2">
                   
<button
  onClick={(e) => {
    e.stopPropagation();
    toggleFavorite(book.id);
  }}
  className={`p-2 rounded-full transition-all duration-300 ${
    isFav(book.id)
      ? "bg-pink-500 text-white"
      : "bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 hover:text-white"
  }`}
  title={isFav(book.id) ? "Remove from Favorites" : "Add to Favorites"}
>
  <Heart className={`w-4 h-4 ${isFav(book.id) ? 'fill-current' : ''}`} />
</button>


                    <button 
  onClick={(e) => {
    e.stopPropagation();
    addToCart(book.id);
  }}
  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full font-medium transition-all duration-300 hover:scale-105"
>
  Add to Cart
</button>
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

export default BrowsePage;
