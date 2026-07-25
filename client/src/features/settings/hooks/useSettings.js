import { useState, useEffect } from 'react';
import { getSettings, updateSettings } from '../services/settingsService';

export function useSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getSettings();
        setSettings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function save(updates) {
    setSaving(true);
    try {
      const data = await updateSettings(updates);
      setSettings(data);
      return true;
    } catch (err) {
      throw err;
    } finally {
      setSaving(false);
    }
  }

  return { settings, loading, saving, save };
}
