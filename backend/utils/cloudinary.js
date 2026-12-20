const { v2: cloudinary } = require('cloudinary');
const { httpError } = require('./helpers');

const configured = () =>
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET;

exports.uploadImage = (buffer, folder, transformation = { width: 1600, height: 1600, crop: 'limit' }) =>
  new Promise((resolve, reject) => {
    if (!configured()) return reject(httpError(503, 'Image uploads are not configured on the server'));
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image', transformation: [transformation, { quality: 'auto' }] }, (err, result) =>
        err ? reject(httpError(502, 'Image upload failed. Please try again.')) : resolve(result.secure_url)
      )
      .end(buffer);
  });
