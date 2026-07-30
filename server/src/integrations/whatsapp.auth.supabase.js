import { supabaseAdmin } from '../config/supabase.js';
import { initAuthCreds, BufferJSON } from '@whiskeysockets/baileys';

export async function useSupabaseAuthState(sessionId, userId) {
  const { data: existing } = await supabaseAdmin
    .from('whatsapp_sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle();

  let creds;
  let keysData;

  if (existing) {
    const raw = JSON.stringify(existing.creds);
    creds = JSON.parse(raw, BufferJSON.reviver);
    keysData = existing.keys || {};
  } else {
    creds = initAuthCreds();
    keysData = {};

    const serialized = JSON.parse(JSON.stringify(creds, BufferJSON.replacer));

    try {
      await supabaseAdmin
        .from('whatsapp_sessions')
        .insert({
          id: sessionId,
          user_id: userId,
          creds: serialized,
          keys: {},
        });
    } catch (e) { /* ignorar */ }
  }

  const persistKeys = async () => {
    try {
      await supabaseAdmin
        .from('whatsapp_sessions')
        .update({ keys: keysData, updated_at: new Date().toISOString() })
        .eq('id', sessionId);
    } catch (e) { /* ignorar */ }
  };

  const keyStore = {
    get: async (type, ids) => {
      const typeData = keysData[type] || {};
      const result = {};
      for (const id of ids) {
        result[id] = typeData[id] || null;
      }
      return result;
    },
    set: async (data) => {
      for (const category in data) {
        if (!keysData[category]) keysData[category] = {};
        for (const id in data[category]) {
          const value = data[category][id];
          if (value) {
            keysData[category][id] = value;
          } else {
            delete keysData[category][id];
          }
        }
      }
      await persistKeys();
    },
    clear: async () => {
      keysData = {};
      await persistKeys();
    },
  };

  const saveCreds = async () => {
    const serialized = JSON.parse(JSON.stringify(creds, BufferJSON.replacer));
    try {
      await supabaseAdmin
        .from('whatsapp_sessions')
        .update({
          creds: serialized,
          keys: keysData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', sessionId);
    } catch (e) { /* ignorar */ }
  };

  return { state: { creds, keys: keyStore }, saveCreds };
}
