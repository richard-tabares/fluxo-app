import { StorageService } from '../services/storage.service.js';

const storageService = new StorageService();

export class UploadController {
  async upload(req, res, next) {
    try {
      if (!req.file) return res.status(400).json({ error: 'No se envió ningún archivo' });

      const image = await storageService.uploadImage(req.file);
      res.json(image);
    } catch (error) {
      next(error);
    }
  }
}
