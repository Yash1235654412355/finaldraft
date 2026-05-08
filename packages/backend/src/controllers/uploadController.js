import { uploadToStorage } from '../services/upload.js';

export async function uploadMedia(req, res, next) {
  try {
    const bucket = req.body.bucket || 'skillfolio-assets';
    const files = req.files || [];
    const uploaded = [];

    for (const file of files) {
      uploaded.push(await uploadToStorage(bucket, file, req.body.folder || 'media'));
    }

    res.status(201).json({ success: true, data: uploaded });
  } catch (error) {
    next(error);
  }
}
