import React, { useEffect, useState } from 'react';

export function BuilderPage() {
  const API_BASE = (() => {
    const envApi = (import.meta as any).env?.VITE_PUBLIC_API;
    if (envApi) return String(envApi).replace(/\/+$/, '');
    const origin = window.location.origin.replace(/\/+$/, '');
    if (/loca\.lt|trycloudflare\.com/i.test(origin)) return origin;
    return `http://${window.location.hostname}:3001`;
  })();
  const [name, setName] = useState('MyApp');
  const [description, setDescription] = useState('MyApp');
  const [webhook, setWebhook] = useState('');
  const [type, setType] = useState<'exe' | 'msi'>('msi');
  const [icon, setIcon] = useState<File | null>(null);
  const [status, setStatus] = useState<string>('');
  const [building, setBuilding] = useState(false);
  const [key, setKey] = useState('');
  const [keyValid, setKeyValid] = useState<boolean | null>(null);
  const [publicPanel, setPublicPanel] = useState<string | null>(null);
  const [publicApi, setPublicApi] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('panel:key');
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj?.key) {
          setKey(obj.key);
          (async () => {
            try {
              const resp = await fetch(`${API_BASE}/api/key/validate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key: obj.key })
              });
              const data = await resp.json();
              setKeyValid(!!data.ok);
              setExpiresAt(data.expiresAt || null);
            } catch {
              setKeyValid(false);
            }
          })();
        }
      }
    } catch {}
  }, []);

  const uploadIcon = async () => {
    if (!icon) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      await fetch(`${API_BASE}/api/build/icon`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: icon.name, data: base64 })
      });
    };
    reader.readAsDataURL(icon);
  };

  const testWebhook = async () => {
    if (!webhook) return;
    setTestingWebhook(true);
    setStatus('Testando webhook...');
    try {
      const resp = await fetch(`${API_BASE}/api/webhook/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhook })
      });
      let data: any = null;
      const ct = resp.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        data = await resp.json();
      } else {
        const t = await resp.text();
        data = { ok: resp.ok, status: resp.status, body: t };
      }
      if (!resp.ok || data?.ok === false) {
        const msg = data?.body || data?.error || `Status ${data?.status || resp.status}`;
        throw new Error(String(msg));
      }
      setStatus('Webhook funcionando.');
    } catch (e: any) {
      setStatus(`Webhook falhou: ${e?.message || String(e)}`);
    } finally {
      setTestingWebhook(false);
    }
  };

  const validateKey = async () => {
    setStatus('Validando key...');
    setKeyValid(null);
    try {
      const resp = await fetch(`${API_BASE}/api/key/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key })
      });
      const data = await resp.json();
      setKeyValid(!!data.ok);
      setExpiresAt(data.expiresAt || null);
      setStatus(data.ok ? 'Key válida.' : 'Key inválida ou expirada.');
    } catch (e: any) {
      setKeyValid(false);
      setStatus(`Erro validando key: ${e?.message || String(e)}`);
    }
  };

  const startPublicLinks = async () => {
    try {
      setStatus('Iniciando links públicos...');
      await fetch(`${API_BASE}/api/tunnels/start`, { method: 'POST' });
      const r = await fetch(`${API_BASE}/api/tunnels`);
      const j = await r.json();
      setPublicPanel(j['5173']?.url || null);
      setPublicApi(j['3001']?.url || null);
      setStatus('Links públicos prontos.');
    } catch (e: any) {
      setStatus(`Não foi possível iniciar links públicos: ${e?.message || String(e)}`);
    }
  };

  const startBuild = async () => {
    setBuilding(true);
    setStatus('Iniciando build...');
    try {
      if (expiresAt && Date.now() > expiresAt) {
        throw new Error('Key expirada');
      }
      await uploadIcon();
      const resp = await fetch(`${API_BASE}/api/build/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, name, description, webhook, key })
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Falha no build');
      if (data.url) {
        setStatus(`Build concluído. Baixar: ${data.url}`);
      } else {
        setStatus(data.file ? `Build concluído: ${data.file}` : 'Build concluído (sem arquivo detectado)');
      }
    } catch (e: any) {
      setStatus(`Erro: ${e?.message || String(e)}`);
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <h1 className="text-3xl font-bold">Builder</h1>
        <div className="glass-card p-6 rounded-xl space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="text-sm text-gray-300">Key</label>
              <input value={key} onChange={e=>setKey(e.target.value)} className="w-full mt-1 p-2 rounded bg-white/5 border border-white/10" placeholder="XXXX-XXXX-XXXX-XXXX" />
            </div>
            <div>
              <button onClick={validateKey} className="w-full px-4 py-2 bg-white text-black rounded-xl">Validar</button>
              {keyValid !== null && (
                <div className={`text-xs mt-2 ${keyValid ? 'text-green-400' : 'text-red-400'}`}>
                  {keyValid ? 'Key válida' : 'Key inválida'}
                </div>
              )}
              {expiresAt && (
                <div className="text-xs mt-1 text-gray-300">
                  {Date.now() > expiresAt ? 'Expirada' : `Expira: ${new Date(expiresAt).toLocaleString()}`}
                </div>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-300">Nome</label>
              <input value={name} onChange={e=>setName(e.target.value)} className="w-full mt-1 p-2 rounded bg-white/5 border border-white/10" />
            </div>
            <div>
              <label className="text-sm text-gray-300">Descrição</label>
              <input value={description} onChange={e=>setDescription(e.target.value)} className="w-full mt-1 p-2 rounded bg-white/5 border border-white/10" />
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-300">Webhook</label>
            <div className="flex gap-3 items-end">
              <input value={webhook} onChange={e=>setWebhook(e.target.value)} className="flex-1 mt-1 p-2 rounded bg-white/5 border border-white/10" />
              <button onClick={testWebhook} disabled={testingWebhook || !webhook} className="px-4 py-2 bg-white text-black rounded-xl disabled:opacity-50">
                {testingWebhook ? 'Testando...' : 'Testar'}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="text-sm text-gray-300">Tipo</label>
              <select value={type} onChange={e=>setType(e.target.value as 'exe'|'msi')} className="w-full mt-1 p-2 rounded bg-white/5 border border-white/10">
                <option value="msi">MSI</option>
                <option value="exe">EXE (NSIS)</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-300">Ícone (.ico ou .png)</label>
              <input type="file" accept=".ico,.png" onChange={e=>setIcon(e.target.files?.[0] || null)} className="w-full mt-1" />
            </div>
          </div>
          <button
            onClick={startBuild}
            disabled={building || !keyValid || (expiresAt !== null && Date.now() > expiresAt)}
            className="px-6 py-3 bg-white text-black rounded-xl disabled:opacity-50"
          >
            {building ? 'Gerando...' : 'Gerar build'}
          </button>
        </div>
        {status && (
          <div className="glass-card p-4 rounded-xl">
            <div className="text-sm">{status}</div>
          </div>
        )}
        <div className="glass-card p-6 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-lg font-semibold">Acesso público (túnel)</div>
            <button onClick={startPublicLinks} className="px-4 py-2 bg-white text-black rounded-xl">Iniciar</button>
          </div>
          <div className="text-sm text-gray-300">
            Painel: {publicPanel ? <a href={publicPanel} target="_blank" rel="noreferrer" className="underline">{publicPanel}</a> : '—'}
          </div>
          <div className="text-sm text-gray-300">
            API: {publicApi ? <a href={publicApi} target="_blank" rel="noreferrer" className="underline">{publicApi}</a> : '—'}
          </div>
        </div>
      </div>
    </div>
  );
}
