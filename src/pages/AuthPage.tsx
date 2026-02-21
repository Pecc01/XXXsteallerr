import React, { useEffect, useState } from 'react';
import { ArrowLeft, Shield, Zap, Database, Key } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function AnimatedBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden -z-10">
      <div className="absolute w-[500px] h-[500px] -top-32 -left-32 bg-blue-800/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute w-[500px] h-[500px] -bottom-32 -right-32 bg-blue-700/20 rounded-full blur-3xl animate-pulse delay-1000" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />
    </div>
  );
}

export function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const planSelected = searchParams.get('plan');
  const [keyCode, setKeyCode] = useState('');
  const [keyLoading, setKeyLoading] = useState(false);
  const [keyError, setKeyError] = useState('');
  const API_BASE = (() => {
    const envApi = (import.meta as any).env?.VITE_PUBLIC_API;
    if (envApi) return String(envApi).replace(/\/+$/, '');
    const origin = window.location.origin.replace(/\/+$/, '');
    if (/loca\.lt|trycloudflare\.com/i.test(origin)) return origin;
    return `http://${window.location.hostname}:3001`;
  })();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('panel:key');
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj?.key) navigate('/builder');
      }
    } catch {}
  }, [navigate]);

  const handleKeyLogin = async () => {
    setKeyError('');
    setKeyLoading(true);
    try {
      const r = await fetch(`${API_BASE}/api/key/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: keyCode.trim().toUpperCase() })
      });
      const j = await r.json();
      if (!j.ok) {
        setKeyError('Key inválida ou expirada');
      } else {
        localStorage.setItem('panel:key', JSON.stringify({ key: keyCode.trim().toUpperCase(), plan: j.plan || null, expiresAt: j.expiresAt || null }));
        navigate('/builder');
      }
    } catch (e: any) {
      setKeyError(e?.message || String(e));
    } finally {
      setKeyLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signIn(email, password);
      } else {
        await signUp(email, password, fullName);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center relative p-4">
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="bubble" style={{ '--translate-x': '100px', '--translate-y': '200px' }} />
        <div className="bubble" style={{ '--translate-x': '-150px', '--translate-y': '-250px' }} />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />
      </div>
      
      <div className="w-full max-w-4xl relative">
        <div className="absolute -top-20 left-0 right-0 flex justify-between items-center">
          <button
            onClick={() => navigate('/')}
            className="text-white/70 hover:text-white transition-colors flex items-center space-x-2 group"
          >
            <ArrowLeft className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" />
            <span>Back</span>
          </button>
          
          <div className="flex items-center space-x-3">
            <img src="/vy.png" alt="XXX Stealler" className="w-12 h-12" />
            <span className="text-xl font-bold">XXX Stealler</span>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="p-8 lg:p-12 bg-black/50">
              <div className="space-y-6">
                <h1 className="text-3xl font-bold leading-tight">
                  Advanced Discord{' '}
                  <span className="text-white">
                    Stealer
                  </span>
                </h1>
                
                <p className="text-gray-400">
                  The most powerful and undetectable Discord token stealer with advanced features.
                </p>

                {planSelected ? (
                  <div className="mt-6 glass-card p-6 rounded-xl space-y-4 backdrop-blur-md bg-white/5 border border-white/10">
                    <div className="flex items-center space-x-3">
                      <Shield className="w-6 h-6 text-white" />
                      <h4 className="text-lg font-medium">Selected Plan</h4>
                    </div>
                    <div className="text-2xl font-bold text-white">
                      {planSelected}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4 mt-8">
                    <Feature 
                      icon={<Database className="w-5 h-5" />} 
                      text="Token Grabber & Password Recovery" 
                    />
                    <Feature 
                      icon={<Shield className="w-5 h-5" />} 
                      text="Anti-Debug Protection" 
                    />
                    <Feature 
                      icon={<Zap className="w-5 h-5" />} 
                      text="Fast & Undetectable" 
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 lg:p-12 flex flex-col justify-center">
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-bold">Access with Key</h2>
                  <p className="text-gray-400 text-sm">Enter your key to open the builder</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-2">
                      <label className="text-sm text-gray-300">Enter your Key</label>
                      <div className="relative">
                        <input
                          value={keyCode}
                          onChange={(e)=>setKeyCode(e.target.value)}
                          className="w-full px-4 py-3 bg-white/5 rounded-xl border border-white/10 focus:border-white focus:ring-2 focus:ring-white/20 transition-all text-white pr-11"
                          placeholder="XXXX-XXXX-XXXX-XXXX"
                        />
                        <Key className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                      {keyError && (
                        <div className="mt-2 text-sm text-red-400">{keyError}</div>
                      )}
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={handleKeyLogin}
                        disabled={keyLoading || !keyCode}
                        className="w-full bg-white text-black hover:bg-gray-100 py-3 rounded-xl font-medium transition-all duration-300 disabled:opacity-50"
                      >
                        {keyLoading ? 'Checking...' : 'Use Key'}
                      </button>
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Feature({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center space-x-3 text-gray-300">
      <div className="p-2 bg-white/10 rounded-lg text-white">
        {icon}
      </div>
      <span>{text}</span>
    </div>
  );
}

export default AuthPage;
