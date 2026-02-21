import React, { useState } from 'react';
import { X, Mail, Lock, Eye, EyeOff, Shield, Database, Zap } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  planSelected?: string;
}

export function AuthModal({ isOpen, onClose, planSelected }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="backdrop-blur-xl bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Lado Esquerdo - Features */}
            <div className="p-8 lg:p-12 bg-black/50">
              <div className="space-y-6">
                <div className="flex items-center space-x-2">
                  <img src="/vy.png" alt="VyStealer Logo" className="w-8 h-8" />
                  <span className="text-2xl font-bold">VyStealer</span>
                </div>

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

            {/* Lado Direito - Form */}
            <div className="p-8 lg:p-12 relative">
              <button
                onClick={onClose}
                className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    {isLogin ? 'Welcome Back!' : 'Create Account'}
                  </h2>
                  <p className="text-gray-400">
                    {isLogin 
                      ? 'Sign in to access your account' 
                      : 'Register to get started with XXX Stealler'}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg flex items-center space-x-2 text-red-400 text-sm">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <p>{error}</p>
                    </div>
                  )}

                  {!isLogin && (
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-lg border border-white/10 focus:border-white/30 focus:ring-2 focus:ring-white/20 transition-all text-white"
                        placeholder="Enter your name"
                        required={!isLogin}
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
                      Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-lg border border-white/10 focus:border-white/30 focus:ring-2 focus:ring-white/20 transition-all text-white pl-11"
                        placeholder="Enter your email"
                        required
                      />
                      <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 rounded-lg border border-white/10 focus:border-white/30 focus:ring-2 focus:ring-white/20 transition-all text-white pl-11 pr-11"
                        placeholder="Enter your password"
                        required
                      />
                      <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-white hover:bg-white/90 text-black py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      isLogin ? 'Sign In' : 'Create Account'
                    )}
                  </button>

                  <div className="text-center mt-6">
                    <p className="text-gray-400">
                      {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                      <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-white hover:text-white/80 font-semibold transition-colors"
                      >
                        {isLogin ? 'Create Account' : 'Sign In'}
                      </button>
                    </p>
                  </div>
                </form>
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
      <div className="p-2 bg-white/5 rounded-lg">
        {icon}
      </div>
      <span>{text}</span>
    </div>
  );
}
