import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ShoppingCart, Trash2, Plus, Minus, Star, 
  CreditCard, ArrowRight, BookOpen
} from 'lucide-react';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  // Add this state at the top with other states
const [isCheckingOut, setIsCheckingOut] = useState(false);
const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get("http://localhost:3000/api/user/cart", { 
        withCredentials: true 
      });
      
      if (res.data?.success) {
        setCartItems(res.data.cart || []);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      if (error.response?.status === 401) {
        window.location.href = '/login';
      }
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromCart = async (bookId) => {
    try {
      await axios.delete(`http://localhost:3000/api/user/cart/${bookId}`, { 
        withCredentials: true 
      });
      setCartItems(prev => prev.filter(item => item.book._id !== bookId));
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  
// Add checkout function
const handleCheckout = async () => {
  try {
    setIsCheckingOut(true);
    const res = await axios.post('http://localhost:3000/api/user/checkout', {}, {
      withCredentials: true
    });
    
    if (res.data.success) {
      setCheckoutSuccess(true);
      setCartItems([]); // Clear cart in UI
      
      // Show success for 3 seconds then redirect
      setTimeout(() => {
        window.location.href = '/my-library';
      }, 3000);
    }
  } catch (error) {
    console.error('Checkout error:', error);
    alert('Failed to process checkout. Please try again.');
  } finally {
    setIsCheckingOut(false);
  }
};

  const updateQuantity = async (bookId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await axios.put(`http://localhost:3000/api/user/cart/${bookId}`, 
        { quantity: newQuantity }, 
        { withCredentials: true }
      );
      
      setCartItems(prev => 
        prev.map(item => 
          item.book._id === bookId 
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.book.price * item.quantity), 0).toFixed(2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading your cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">

      {/* CHECKOUT SUCCESS MESSAGE */}
{checkoutSuccess && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl p-8 text-center max-w-md mx-4">
      <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
        </svg>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">Purchase Successful! 🎉</h3>
      <p className="text-gray-600 mb-4">Your books have been purchased successfully!</p>
      <p className="text-sm text-gray-500">Redirecting to your library...</p>
    </div>
  </div>
)}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
            Shopping Cart
          </h1>
          <p className="text-xl text-gray-300">
            {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingCart className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Your cart is empty</h3>
            <p className="text-gray-400 mb-6">Add some books to get started!</p>
            <a
              href="/search"
              className="inline-block px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-full font-medium transition-all duration-300 hover:scale-105"
            >
              Browse Books
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.book._id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 flex items-center space-x-4">
                 <img
  src={(() => {
    const imageUrl = item.book.coverImageUrl 
      ? `http://localhost:3000${item.book.coverImageUrl}`
      : 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop';
    console.log('Cart Image URL:', imageUrl); // This will show the exact URL
    console.log('Book data:', item.book); // This will show the book object
    return imageUrl;
  })()}
  alt={item.book.title}
  onError={(e) => {
    console.log('Image failed to load:', e.target.src);
    e.target.src = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop';
  }}
  className="w-20 h-28 object-cover rounded-lg"
/>

                  
                  <div className="flex-1">
                    <h3 className="text-white font-semibold text-lg">{item.book.title}</h3>
                    <p className="text-gray-400">by {item.book.authorName}</p>
                    
                    <div className="flex items-center mt-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                      <span className="text-white text-sm">{item.book.rating || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center bg-slate-800/50 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.book._id, item.quantity - 1)}
                        className="p-2 text-gray-400 hover:text-white"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 py-2 text-white">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.book._id, item.quantity + 1)}
                        className="p-2 text-gray-400 hover:text-white"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-purple-400 font-bold text-lg">${(item.book.price * item.quantity).toFixed(2)}</p>
                      <p className="text-gray-400 text-sm">${item.book.price} each</p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.book._id)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-full transition-all duration-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 h-fit">
              <h3 className="text-white text-xl font-bold mb-6">Order Summary</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span>${calculateTotal()}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <hr className="border-gray-600" />
                <div className="flex justify-between text-white text-lg font-bold">
                  <span>Total</span>
                  <span>${calculateTotal()}</span>
                </div>
              </div>

             <button 
  onClick={handleCheckout}
  disabled={isCheckingOut || cartItems.length === 0}
  className={`w-full py-4 rounded-2xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
    isCheckingOut 
      ? 'bg-gray-500 cursor-not-allowed' 
      : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 hover:scale-105'
  } text-white`}
>
  {isCheckingOut ? (
    <>
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
      <span>Processing...</span>
    </>
  ) : (
    <>
      <CreditCard className="w-5 h-5" />
      <span>Proceed to Checkout</span>
      <ArrowRight className="w-5 h-5" />
    </>
  )}
</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
