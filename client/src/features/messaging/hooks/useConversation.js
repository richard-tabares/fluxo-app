import { useEffect, useCallback } from 'react';
import { useConversationStore } from '../stores/conversationStore';

export function useConversation(prospectId) {
  const conversations = useConversationStore((s) => s.conversations);
  const loading = useConversationStore((s) => s.loading);
  const fetchConversation = useConversationStore((s) => s.fetchConversation);
  const subscribeToMessages = useConversationStore((s) => s.subscribeToMessages);
  const unsubscribeFromMessages = useConversationStore((s) => s.unsubscribeFromMessages);
  const sendMessage = useConversationStore((s) => s.send);

  const messages = conversations[prospectId] || [];

  useEffect(() => {
    fetchConversation(prospectId);
    subscribeToMessages(prospectId);
    return () => unsubscribeFromMessages();
  }, [prospectId, fetchConversation, subscribeToMessages, unsubscribeFromMessages]);

  const send = useCallback(async (content, aiGenerated = false, images = []) => {
    await sendMessage(prospectId, content, aiGenerated, images);
  }, [prospectId, sendMessage]);

  const remove = useCallback(async (messageId) => {
    await useConversationStore.getState().deleteMessage(messageId, prospectId);
  }, [prospectId]);

  const refresh = useCallback(() => fetchConversation(prospectId), [prospectId, fetchConversation]);

  return { messages, loading, send, remove, refresh };
}
