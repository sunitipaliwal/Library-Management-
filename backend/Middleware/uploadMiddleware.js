// backend/Middleware/uploadMiddleware.js
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';

dotenv.config();

// 🔹 Cloudinary Config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// 🔹 Cloudinary Storage
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = 'uploads';
    if (file.fieldname === 'coverImage') folder = 'covers';
    else if (file.fieldname === 'file') folder = 'books';

    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const sanitizedOriginalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');

    return {
      folder,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'epub', 'mobi', 'txt', 'doc', 'docx'],
      public_id: `${file.fieldname}-${uniqueSuffix}-${sanitizedOriginalName}`
    };
  }
});

// 🔹 File Filter
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'coverImage') {
    const ok = ['image/jpeg','image/jpg','image/png','image/webp','image/gif'].includes(file.mimetype);
    return cb(ok ? null : new Error('Cover image must be JPEG, JPG, PNG, WebP, or GIF'), ok);
  } else if (file.fieldname === 'file') {
    const ok = [
      'application/pdf',
      'application/epub+zip',
      'application/x-mobipocket-ebook',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ].includes(file.mimetype);
    return cb(ok ? null : new Error('Book file must be PDF, EPUB, MOBI, TXT, DOC, or DOCX'), ok);
  }
  return cb(new Error('Unexpected field'), false);
};

// 🔹 Multer Upload Config
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024, fieldSize: 100 * 1024 * 1024, files: 2 }
});

// 🔹 Export Middleware
export const uploadBookFiles = upload.fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'file', maxCount: 1 }
]);