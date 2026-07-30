import { supabaseAdmin } from '../config/supabase.js';

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'campaign-images';

export class StorageService {
  async uploadImage(file) {
    const ext = file.originalname?.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) throw new Error(`Error subiendo imagen: ${error.message}`);

    const { data: publicUrl } = supabaseAdmin.storage
      .from(BUCKET)
      .getPublicUrl(fileName);

    return {
      url: publicUrl.publicUrl,
      name: file.originalname,
    };
  }

  async deleteImage(url) {
    const path = url.split('/').pop();
    if (!path) return;

    await supabaseAdmin.storage
      .from(BUCKET)
      .remove([path]);
  }
}
