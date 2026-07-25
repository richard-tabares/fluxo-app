import { useState, useEffect, useCallback } from 'react';
import { getConversation, sendMessage } from '../services/messageService';
import { supabase } from '../../../shared/services/supabase';

export function useConversation(prospectId) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!prospectId) return;
    setLoading(true);
    try {
      const data = await getConversation(prospectId);
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [prospectId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!prospectId) return;

    const channel = supabase
      .channel(`messages:${prospectId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `prospect_id=eq.${prospectId}`,
        },
        (payload) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });
        },
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [prospectId]);

  async function send(content) {
    await sendMessage(prospectId, content);
    await load();
  }

  return { messages, loading, send, refresh: load };
}
