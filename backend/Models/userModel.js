// models/User.js
import mongoose from 'mongoose';



const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  readingList: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book'
  }],
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book'
  }],
  publishedBooks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book'
  }],
  booksBought: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Purchase'
  }],
  cart: [{
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  quantity: { type: Number, default: 1 }
}],
purchasedBooks: [{
  books: [{
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
    quantity: { type: Number, default: 1 },
    price: { type: Number, required: true }
  }],
  total: { type: Number, required: true },
  purchaseDate: { type: Date, default: Date.now }
}]



  
},
{timestamps: true});

let userModel;
export  default  userModel = mongoose.model('User', userSchema);
