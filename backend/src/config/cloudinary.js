import { v2 as cloudinary } from 'cloudinary';

let configured = false;

const ensureConfigured = () => {
  if (configured) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not configured');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  configured = true;
};

/**
 * Uploads an in-memory image buffer to Cloudinary under the specified folder.
 */
export const uploadImageBuffer = (buffer, folder = 'skycakes/products') => {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(new Error('Image upload to cloud storage failed'));
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
};

/**
 * Deletes an image asset from Cloudinary by its publicId.
 */
export const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return null;
  ensureConfigured();

  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
};
