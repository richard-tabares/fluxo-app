import { create } from 'zustand';
import { getConversation, sendMessage, deleteMessage } from '../services/messageService';
import { supabase } from '../../../shared/services/supabase';

export const useConversationStore = create((set, get) => ({
  conversations: {},
  loading: false,
  activeChannel: null,

  fetchConversation: async (prospectId) => {
    if (!prospectId) return;
    set({ loading: true });
    try {
      const data = await getConversation(prospectId);
      set((s) => ({
        conversations: { ...s.conversations, [prospectId]: data },
        loading: false,
      }));
    } catch (err) {
      console.error(err);
      set({ loading: false });
    }
  },

  subscribeToMessages: (prospectId) => {
    const { activeChannel } = get();
    if (activeChannel) {
      supabase.removeChannel(activeChannel);
    }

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
          set((s) => {
            const msgs = s.conversations[prospectId] || [];
            if (msgs.some((m) => m.id === payload.new.id)) return s;
            const tempIdx = msgs.findIndex(
              (m) => m.id?.startsWith('temp-') && m.content === payload.new.content && m.direction === payload.new.direction
            );
            if (tempIdx !== -1) {
              const updated = [...msgs];
              updated[tempIdx] = payload.new;
              return { conversations: { ...s.conversations, [prospectId]: updated } };
            }
            return {
              conversations: {
                ...s.conversations,
                [prospectId]: [...msgs, payload.new],
              },
            };
          });
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `prospect_id=eq.${prospectId}`,
        },
        (payload) => {
          set((s) => {
            const msgs = s.conversations[prospectId] || [];
            const idx = msgs.findIndex((m) => m.id === payload.new.id);
            if (idx === -1) return s;
            const updated = [...msgs];
            updated[idx] = { ...updated[idx], ...payload.new };
            return { conversations: { ...s.conversations, [prospectId]: updated } };
          });
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `prospect_id=eq.${prospectId}`,
        },
        (payload) => {
          set((s) => {
            const msgs = s.conversations[prospectId] || [];
            return {
              conversations: {
                ...s.conversations,
                [prospectId]: msgs.filter((m) => m.id !== payload.old.id),
              },
            };
          });
        },
      )
      .subscribe();

    set({ activeChannel: channel });
  },

  unsubscribeFromMessages: () => {
    const { activeChannel } = get();
    if (activeChannel) {
      supabase.removeChannel(activeChannel);
      set({ activeChannel: null });
    }
  },

  send: async (prospectId, content, aiGenerated = false, images = []) => {
    const optimistic = {
      id: `temp-${Date.now()}`,
      prospect_id: prospectId,
      content,
      direction: 'outbound',
      status: 'sending',
      created_at: new Date().toISOString(),
    };

    set((s) => ({
      conversations: {
        ...s.conversations,
        [prospectId]: [...(s.conversations[prospectId] || []), optimistic],
      },
    }));

    try {
      const result = await sendMessage(prospectId, content, aiGenerated, images);
      set((s) => ({
        conversations: {
          ...s.conversations,
          [prospectId]: (s.conversations[prospectId] || []).map((m) =>
            m.id === optimistic.id ? { ...result, id: result.id || m.id } : m
          ),
        },
      }));
    } catch (err) {
      set((s) => {
        const msgs = s.conversations[prospectId] || [];
        const filtered = msgs.filter((m) => m.id !== optimistic.id);
        if (filtered.length === msgs.length) {
          return {
            conversations: {
              ...s.conversations,
              [prospectId]: msgs.filter(
                (m) => !(m.content === content && m.direction === 'outbound' && (m.status === 'pending' || m.status === 'failed'))
              ),
            },
          };
        }
        return { conversations: { ...s.conversations, [prospectId]: filtered } };
      });
      throw err;
    }
  },

  deleteMessage: async (id, prospectId) => {
    const previous = get().conversations[prospectId] || [];

    set((s) => ({
      conversations: {
        ...s.conversations,
        [prospectId]: (s.conversations[prospectId] || []).filter((m) => m.id !== id),
      },
    }));

    try {
      await deleteMessage(id);
    } catch (err) {
      set((s) => ({
        conversations: {
          ...s.conversations,
          [prospectId]: previous,
        },
      }));
      throw err;
    }
  },
}));
