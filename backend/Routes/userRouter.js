import express from 'express';
import { Login, Logout, Signup, getProfile } from '../Controllers/userController.js';

// NEW: imports for favorites and protect
import { protect } from '../Middleware/protect.js';
import userModel from '../Models/userModel.js';
import { bookModel } from '../Models/bookModel.js';

export const userRouter = express.Router();

// TEST ROUTE - Add this first
userRouter.get('/test', (req, res) => {
  res.json({ success: true, message: 'Router is working!' });
});

// Routes (your originals - unchanged)
userRouter.post('/signup', Signup);
userRouter.post('/login', Login);
userRouter.post('/logout', Logout);
userRouter.post('/profile', getProfile); // Expects userId in req.body (keep as-is)

// NEW: Add a secure GET /profile for logged-in user without userId in body
userRouter.get('/profile', protect, async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id)
      .select('-password')
      .populate('publishedBooks')
      .populate('favorites');

    if (!user) return res.status(404).json({ success: false, msg: 'User not found' });

    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, msg: 'Error fetching profile' });
  }
});

// NEW: Favorites routes (minimal additions)
userRouter.post('/favorites/:bookId', protect, async (req, res) => {
  try {
    const { bookId } = req.params;
    await userModel.findByIdAndUpdate(req.user._id, { $addToSet: { favorites: bookId } });
    await bookModel.findByIdAndUpdate(bookId, { $addToSet: { favorites: req.user._id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, msg: 'Error adding favorite' });
  }
});

userRouter.delete('/favorites/:bookId', protect, async (req, res) => {
  try {
    const { bookId } = req.params;
    await userModel.findByIdAndUpdate(req.user._id, { $pull: { favorites: bookId } });
    await bookModel.findByIdAndUpdate(bookId, { $pull: { favorites: req.user._id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, msg: 'Error removing favorite' });
  }
});

userRouter.get('/favorites', protect, async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id).populate('favorites');
    res.json({ success: true, favorites: user.favorites });
  } catch (err) {
    res.status(500).json({ success: false, msg: 'Error loading favorites' });
  }
});

// CART ROUTES - ADD THESE
userRouter.post('/cart/:bookId', protect, async (req, res) => {
  try {
    const { bookId } = req.params;
    const { quantity = 1 } = req.body;
    
    const user = await userModel.findById(req.user._id);
    
    // Check if book already in cart
    const existingItem = user.cart.find(item => item.book.toString() === bookId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      user.cart.push({ book: bookId, quantity });
    }
    
    await user.save();
    res.json({ success: true });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ success: false, msg: 'Error adding to cart' });
  }
});

userRouter.get('/cart', protect, async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id).populate('cart.book');
    res.json({ success: true, cart: user.cart || [] });
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ success: false, msg: 'Error loading cart' });
  }
});

userRouter.put('/cart/:bookId', protect, async (req, res) => {
  try {
    const { bookId } = req.params;
    const { quantity } = req.body;
    
    const user = await userModel.findById(req.user._id);
    const cartItem = user.cart.find(item => item.book.toString() === bookId);
    
    if (cartItem) {
      cartItem.quantity = quantity;
      await user.save();
    }
    
    res.json({ success: true });
  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ success: false, msg: 'Error updating cart' });
  }
});

userRouter.delete('/cart/:bookId', protect, async (req, res) => {
  try {
    const { bookId } = req.params;
    await userModel.findByIdAndUpdate(req.user._id, { 
      $pull: { cart: { book: bookId } } 
    });
    res.json({ success: true });
  } catch (err) {
    console.error('Remove cart error:', err);
    res.status(500).json({ success: false, msg: 'Error removing from cart' });
  }
});

// CHECKOUT ROUTE - THE MISSING ONE!
userRouter.post('/checkout', protect, async (req, res) => {
  try {
    console.log('Checkout started for user:', req.user._id);
    
    const user = await userModel.findById(req.user._id).populate('cart.book');
    
    if (!user.cart || user.cart.length === 0) {
      return res.status(400).json({ success: false, msg: 'Cart is empty' });
    }

    // Calculate total
    const total = user.cart.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
    
    // Create purchase data
    const purchaseData = {
      books: user.cart.map(item => ({
        book: item.book._id,
        quantity: item.quantity,
        price: item.book.price
      })),
      total: total,
      purchaseDate: new Date()
    };

    // Add to user's purchased books
    user.purchasedBooks.push(purchaseData);
    
    // Clear cart after purchase
    user.cart = [];
    
    await user.save();

    res.json({ 
      success: true, 
      message: 'Purchase completed successfully!',
      purchase: purchaseData
    });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ success: false, msg: 'Error processing checkout', error: err.message });
  }
});

// Get user's purchased books
userRouter.get('/purchases', protect, async (req, res) => {
  try {
    const user = await userModel.findById(req.user._id)
      .populate('purchasedBooks.books.book');
    
    res.json({ success: true, purchases: user.purchasedBooks || [] });
  } catch (err) {
    console.error('Get purchases error:', err);
    res.status(500).json({ success: false, msg: 'Error loading purchases' });
  }
});
