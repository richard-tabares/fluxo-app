import { supabase } from '../config/supabase.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: true, message: 'Token requerido' });
    }

    const token = authHeader.split(' ')[1];
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ error: true, message: 'Token inválido o expirado' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ error: true, message: 'Error de autenticación' });
  }
};
