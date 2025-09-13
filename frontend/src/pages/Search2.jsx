import React, { useEffect, useState } from 'react'
import axios from 'axios'

 
import {
  BookOpen, Search, Filter, Grid3X3, List, Star, Eye, Heart,
  Clock, TrendingUp, Award, Zap, Globe, Users, Brain, Palette,
  Music, Gamepad2, Coffee, Briefcase, Lightbulb
} from 'lucide-react';

const Search2 = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks]= useState([]);
  const [search, setSearch ]= useState("");

  const genres = [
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

  useEffect(() => {
    const handleBooks = async () => {
      const res = await axios.get('http://localhost:3000/books');
      if (res.data.success) {
        console.log(res.data.books)
        setBooks(res.data.books)
        setFilteredBooks(res.data.books)
       
      }
    }
    handleBooks();
  }, [])

useEffect(() => {
  if (typeof search !== "string" || search.trim() === "") {
    setFilteredBooks(books);
  } else {
    setFilteredBooks(
      books.filter(
        (book) =>
          book.title.toLowerCase().includes(search.toLowerCase()) ||
          book.author.toLowerCase().includes(search.toLowerCase())
      )
    );
  }
}, [search, books]);
      
  const handleCategory= async (genreId)=>{

    if(genreId==="all"){
        setFilteredBooks(books);
    }
    setFilteredBooks(books.filter(book=>book.genre==genreId));
  }
  
  return (
    <div className=' bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 min-h-screen flex flex-col items-center justify-start gap-8 p-6'>
      
      <h1 className='text-3xl md:text-4xl font-extrabold text-white text-center drop-shadow-lg'>
        Browse Your Desired Books of Different Genres
      </h1>
      <p className="text-xl text-gray-200 mb-4 max-w-2xl text-center">
        Discover thousands of books across every genre. From bestsellers to hidden gems, find your next great read.
      </p>
      
     
      <div className='relative w-full max-w-lg'>
        <Search className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-600'/>
        <input 
          type='text' 
          placeholder="Search for the author or by book"
          value={search}
          onChange={(e)=>setSearch(e.target.value)}
          className='w-full pl-10 pr-4 py-3 bg-pink-200 border border-purple-300 rounded-2xl placeholder-gray-600 focus:outline-none'
        />
      </div>

     
      <h2 className="text-3xl font-bold text-white">Categories</h2>

      <div className="grid grid-cols-2 md:grid-cols-7 gap-6 mt-8 w-full max-w-6xl">

        {genres.map((genre) => (
          <button
            // to={`/genre/${genre}`} 
            onClick={()=>(
              handleCategory(genre.id)
            )}
            key={genre.id}
            className="bg-pink-200  text-purple-900 font-bold rounded-2xl flex items-center justify-center text-center
                       shadow-md hover:shadow-xl hover:bg-purple-200 transition-all
                       h-40 w-full" 
          > 
          {/* for rendering by its name */}
            <div className='flex flex-col items-center justify-center gap-2'>   
              <genre.icon  className='w-8 h-8 text-white'/>
              <span  className="text-purple-800 font-medium text-sm mb-1 group-hover:text-purple-300 transition-colors duration-300">{genre.name}</span>
            </div>
             <p className="text-gray-400 text-xs">{genre.count} books</p>
          </button>
        ))}
      </div>
      {/* books section */}
      <div className='mt-12 w-full max-w-6xl'>
        <h2 className='text-2xl font-bold text-white mb-6'>All Books</h2>
        <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6'>
          {filteredBooks.map((book,ind)=>( 

            <div key={ind} className='bg-white rounded-xl shadow-md p-4 flex flex-cols items-center '>
              <h3 className='font-bol text-purple-900'>{book.title}</h3>
              <p className='text-gray-700 text-sm'>{book.author}</p>
              <span className='text-xs text-gray-500 mt-1'>{book.genre}</span>
             <img src={book.
coverImageUrl} alt={book.title} className='w-full h-48 object-cover rounded-md mb-3'/>
            </div>
          ))} </div>
      </div>
      {/* <div>books not found</div> */}
    </div>
  )
}

export default Search2
