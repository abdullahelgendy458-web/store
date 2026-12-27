const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function uploadToCloud(img, folder = 'store') {
  if (!img || typeof img !== 'string') return img;
  if (!img.startsWith('data:image/')) return img;
  const res = await cloudinary.uploader.upload(img, {
    folder,
    resource_type: 'image',
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });
  return res.secure_url;
}

module.exports = { uploadToCloud };
