export function ApifyConfig({ config, onChange }) {
  return (
    <div>
      <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
        Apify
      </h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">API Key</label>
          <input
            type="password"
            value={config.apify_api_key || ''}
            onChange={e => onChange('apify_api_key', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-shadow"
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
      <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
        DeepSeek (OpenAI compatible)
      </h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">API Key</label>
          <input
            type="password"
            value={config.openai_api_key || ''}
            onChange={e => onChange('openai_api_key', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-shadow"
            placeholder="sk-..."
          />
        </div>
        <p className="text-xs text-slate-400">Compatible con DeepSeek, OpenAI y cualquier API con el mismo formato.</p>
      </div>
    </div>
  );
}
