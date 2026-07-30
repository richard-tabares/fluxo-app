import { useState, useEffect, useRef } from 'react';
import { getStatus, connectWhatsApp, disconnectWhatsApp, resetWhatsApp, fetchQRStream } from '../services/whatsappConnectionService';
import { useAuth } from '../../../shared/hooks/useAuth';

export function useWhatsAppConnection() {
  const { user } = useAuth();
  const [qr, setQr] = useState(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('checking');
  const sessionIdRef = useRef(null);
  const abortRef = useRef(false);

  useEffect(() => {
    checkStatus();
    return () => { abortRef.current = true; };
  }, [user]);

  async function checkStatus() {
    try {
      const s = await getStatus();
      setConnected(s.connected);
      setStatus(s.connected ? 'connected' : 'disconnected');
    } catch {
      setStatus('error');
    }
  }

  async function startConnection() {
    if (loading) return;
    setLoading(true);
    setStatus('connecting');
    setQr(null);
    abortRef.current = false;

    try {
      const result = await connectWhatsApp();
      sessionIdRef.current = result.sessionId;

      fetchQRStream(
        result.sessionId,
        (qrData) => { if (!abortRef.current) { setQr(qrData); setStatus('scan_qr'); setLoading(false); } },
        (connectedData) => { if (!abortRef.current) { setConnected(connectedData); setStatus(connectedData ? 'connected' : 'disconnected'); } },
        () => { if (!abortRef.current) { setStatus('error'); setLoading(false); } }
      );
    } catch (err) {
      if (!abortRef.current) { setStatus('error'); setLoading(false); }
    }
  }

  async function handleDisconnect() {
    try {
      await disconnectWhatsApp();
      setConnected(false);
      setStatus('disconnected');
      setQr(null);
    } catch {}
  }

  async function handleReset() {
    setLoading(true);
    setQr(null);
    setConnected(false);
    try {
      await resetWhatsApp();
      setStatus('disconnected');
    } catch {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  }

  return { qr, connected, loading, status, startConnection, disconnect: handleDisconnect, reset: handleReset, checkStatus };
}
