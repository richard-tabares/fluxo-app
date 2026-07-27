export function ApifyConfig({ config, onChange }) {
  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-3">Apify</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
          <input
            type="password"
            value={config.apify_api_key || ''}
            onChange={e => onChange('apify_api_key', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="apify_api_..."
          />
        </div>
      </div>
    </div>
  );
}

export function AIConfig({ config, onChange }) {
  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-3">DeepSeek (OpenAI compatible)</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
          <input
            type="password"
            value={config.openai_api_key || ''}
            onChange={e => onChange('openai_api_key', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="sk-..."
          />
        </div>
        <p className="text-xs text-gray-400">Compatible con DeepSeek, OpenAI y cualquier API con el mismo formato.</p>
      </div>
    </div>
  );
}
