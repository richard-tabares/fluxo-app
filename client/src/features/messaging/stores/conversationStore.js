import { create } from 'zustand';
import { getConversation, sendMessage } from '../services/messageService';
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
            return {
              conversations: {
                ...s.conversations,
                [prospectId]: [...msgs, payload.new],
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

  send: async (prospectId, content) => {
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
      const result = await sendMessage(prospectId, content);
      set((s) => ({
        conversations: {
          ...s.conversations,
          [prospectId]: (s.conversations[prospectId] || []).map((m) =>
            m.id === optimistic.id ? { ...result, id: result.id || m.id } : m
          ),
        },
      }));
    } catch (err) {
      set((s) => ({
        conversations: {
          ...s.conversations,
          [prospectId]: (s.conversations[prospectId] || []).filter(
            (m) => m.id !== optimistic.id
          ),
        },
      }));
      throw err;
    }
  },
}));
