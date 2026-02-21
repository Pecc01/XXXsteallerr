import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { 
  Layout, 
  Settings, 
  LogOut,
  Home,
  CreditCard,
  UserCircle,
  Monitor,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Plus,
  Shield,
  Rocket,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Zap,
  Search,
  User,
  Phone,
  Mail,
  Building2,
  FileText,
  AlertCircle,
  Image,
  Car,
  X,
  Database,
  Syringe,
  Clock,
  Lock,
  Eye
} from 'lucide-react';
import { supabase } from '../lib/supabase';

import { CheckoutModal } from '../components/CheckoutModal';
import { NameSearchModal } from '../components/NameSearchModal';
import type { GCPInstance, Subscription } from '../types/database';
import { LogsViewer } from '../components/LogsViewer';
import { BotConfig } from '../components/BotConfig';
import { BackupCodesModal } from '../components/BackupCodesModal';

function AnimatedBackground() {
  useEffect(() => {
    const createBubble = () => {
      const bubble = document.createElement('div');
      bubble.className = 'bubble';
      
      const size = Math.random() * 150 + 100;
      bubble.style.width = `${size}px`;
      bubble.style.height = `${size}px`;
      
      const startX = Math.random() * window.innerWidth;
      const startY = Math.random() * window.innerHeight;
      bubble.style.left = `${startX}px`;
      bubble.style.top = `${startY}px`;
      
      const translateX = (Math.random() - 0.5) * 400;
      const translateY = -Math.random() * 400;
      bubble.style.setProperty('--translate-x', `${translateX}px`);
      bubble.style.setProperty('--translate-y', `${translateY}px`);
      
      document.getElementById('bubble-container').appendChild(bubble);
      
      setTimeout(() => {
        bubble.remove();
      }, 30000);
    };

    for (let i = 0; i < 8; i++) {
      createBubble();
    }

    const interval = setInterval(createBubble, 4000);

    return () => clearInterval(interval);
  }, []);

  return <div id="bubble-container" className="fixed inset-0 pointer-events-none overflow-hidden" />;
}

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<any>(null);
  const [showNameSearchModal, setShowNameSearchModal] = useState(false);
  const [selectedDatabase, setSelectedDatabase] = useState<'cadsus' | 'sipni' | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [discordToken, setDiscordToken] = useState('');
  const [discordPassword, setDiscordPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [newToken, setNewToken] = useState<string | null>(null);

  // Verifica se está na rota de logs
  const isLogsPage = location.pathname === '/logs';

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const fetchUserData = async () => {
    if (!user) return;

    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;
      setIsAdmin(profile?.is_admin || false);

      const { data: subscriptions, error: subscriptionError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1);

      if (subscriptionError) throw subscriptionError;
      setSubscription(subscriptions?.[0] || null);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [user]);

  if (!user) {
    return <Navigate to="/auth" />;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const menuItems = [
    { icon: Home, label: 'Dashboard', id: 'dashboard' },
    { icon: Database, label: 'Logs', id: 'logs' },
    { icon: CreditCard, label: 'Plan', id: 'plan' },
    { icon: UserCircle, label: 'Profile', id: 'profile' },
    ...(isAdmin ? [{ icon: ShieldAlert, label: 'Admin', id: 'admin' }] : []),
  ];

  const handleMenuClick = (id: string) => {
    if (id === 'admin') {
      navigate('/admin');
    } else {
      setActiveSection(id);
    }
  };

  const plans = [
    {
      title: "XXX - weekly",
      price: "$13",
      validity: "7 days",
      specs: [

        "Token Grabber",
        "Password Recovery",
        "Panel Access",
        "Anti-Debug",
        "File Stealer",
        "Cookie Logger",
        "Screen Logger",
        "Updates"
      ]
    },
    {
      title: "XXX - monthly",
      price: "$32",
      validity: "30 days",
      specs: [

        "Token Grabber",
        "Password Recovery",
        "Panel Access",
        "Anti-Debug",
        "File Stealer",
        "Cookie Logger",
        "Screen Logger",
        "Updates"
      ],
      highlighted: true
    },
    {
      title: "XXX - Lifetime",
      price: "$70",
      validity: "Lifetime",
      specs: [
        "Token Grabber",
        "Password Recovery",
        "Panel Access",
        "Anti-Debug",
        "File Stealer",
        "Cookie Logger",
        "Screen Logger",
        "Updates"
      ]
    }
  ];

  const renderPlanCard = (plan) => (
    <div
      key={plan.title}
      onMouseEnter={() => setSelectedPlanForCheckout(plan)}
      onMouseLeave={() => setSelectedPlanForCheckout(null)}
      className={`relative p-8 rounded-xl transition-all duration-500 hover-lift group ${
        plan.highlighted 
          ? 'glass-card border-white shadow-lg shadow-white/20' 
          : 'glass-card'
      }`}
    >
      {plan.highlighted && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white text-black px-4 py-1 rounded-full text-sm font-medium">
          Most Popular
        </div>
      )}
      <div className="relative">
        <h3 className="text-2xl font-semibold mb-2 group-hover:text-white transition-colors">{plan.title}</h3>
        <div className="mb-2">
          <span className="text-4xl font-bold text-white">{plan.price}</span>
        </div>
        <p className="text-white mb-6 text-sm">Validity: {plan.validity}</p>
        <ul className="space-y-3 mb-8">
          {plan.specs.map((spec, index) => (
            <li key={index} className="flex items-center text-gray-300 group-hover:text-white transition-colors">
              <Shield className="w-4 h-4 text-white mr-2" />
              {spec}
            </li>
          ))}
        </ul>
        <button
          onClick={(e) => {
            e.stopPropagation();
            window.open('https://discord.gg/vygang', '_blank');
            setSelectedPlanForCheckout(plan);
            setShowCheckoutModal(true);
          }}
          className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-500 flex items-center justify-center space-x-2 group hover:scale-105 ${
            plan.highlighted
              ? 'bg-white text-black hover:bg-gray-200'
              : 'glass-button text-white hover:bg-white/10'
          }`}
        >
          <span>Join Discord to Purchase</span>
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );

  const isSubscriptionValid = () => {
    if (!subscription) return false;
    const expirationDate = new Date(subscription.expires_at);
    return expirationDate > new Date();
  };

  const handleEnable2FA = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/discord/enable2fa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token: discordToken,
          password: discordPassword
        })
      });

      if (!response.ok) {
        throw new Error('Falha ao ativar 2FA');
      }

      const data = await response.json();
      setBackupCodes(data.backup_codes.map((code: any) => code.code));
      setNewToken(data.new_token);
      setShowBackupCodes(true);
    } catch (error) {
      console.error('Erro:', error);
      setError('Falha ao ativar 2FA. Por favor, tente novamente.');
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="text-center space-y-4">
            <Loader2 className="w-12 h-12 text-white animate-spin mx-auto" />
            <p className="text-white animate-pulse">Carregando seu dashboard...</p>
          </div>
        </div>
      );
    }

    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="h-[calc(100vh-160px)] flex items-center justify-center">
            <div className="space-y-6 w-full max-w-7xl">
              {showWelcome && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/90 z-50">
                  <div className="text-center space-y-4 animate-fadeOut">
                    <Sparkles className="w-16 h-16 text-white mx-auto animate-pulse" />
                    <h2 className="text-3xl font-bold text-white">Welcome, {user.user_metadata.full_name}!</h2>
                  </div>
                </div>
              )}
              
              {!subscription ? (
                <div className="glass-card p-12 rounded-2xl hover-lift max-w-3xl mx-auto">
                  <div className="text-center space-y-8">
                    <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 mb-8">
                      <Sparkles className="w-4 h-4 text-white" />
                      <span className="text-sm text-white">Premium Access</span>
                    </div>
                    
                    <h3 className="text-3xl font-bold text-white mb-4">
                      No Active Subscription
                    </h3>
                    
                    <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                      To start using XXX Stealler's powerful features, you need to subscribe to a plan.
                      Get access to the best token stealer in the market!
                    </p>
                    
                    <div className="flex justify-center mt-8">
                      <button
                        onClick={() => setActiveSection('plan')}
                        className="group relative px-8 py-4 bg-white text-black rounded-xl overflow-hidden hover:scale-105 transition-all duration-500 shadow-lg flex items-center space-x-3"
                      >
                        <div className="absolute inset-0 bg-gray-200 transform -skew-x-12 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                        <span className="relative flex items-center justify-center space-x-2 font-semibold text-lg">
                          <Plus className="w-5 h-5" />
                          <span>Subscribe Now</span>
                          <Rocket className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                        </span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                      <div className="glass-card p-6 rounded-xl text-center group hover:border-white/40">
                        <Database className="w-8 h-8 text-white mx-auto mb-4 transform group-hover:scale-110 transition-transform" />
                        <h4 className="text-white font-semibold mb-2">Token Grabber</h4>
                        <p className="text-gray-400">Secure Discord token extraction with anti-delete protection</p>
                      </div>
                      
                      <div className="glass-card p-6 rounded-xl text-center group hover:border-white/40">
                        <Shield className="w-8 h-8 text-white mx-auto mb-4 transform group-hover:scale-110 transition-transform" />
                        <h4 className="text-white font-semibold mb-2">Anti-Debug</h4>
                        <p className="text-gray-400">Advanced protection against analysis and detection</p>
                      </div>
                      
                      <div className="glass-card p-6 rounded-xl text-center group hover:border-white/40">
                        <Zap className="w-8 h-8 text-white mx-auto mb-4 transform group-hover:scale-110 transition-transform" />
                        <h4 className="text-white font-semibold mb-2">Password Recovery</h4>
                        <p className="text-gray-400">Retrieve stored credentials and session data</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  {isSubscriptionValid() ? (
                    <>
                      {/* Status Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="glass-card p-6 rounded-xl hover-lift group">
                          <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-purple-500/20 rounded-lg">
                              <Database className="w-6 h-6 text-purple-400" />
                            </div>
                            <span className="text-xs text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full">
                              Last 24h
                            </span>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-1">0</h3>
                          <p className="text-gray-400 text-sm">Total Logs</p>
                        </div>

                        <div className="glass-card p-6 rounded-xl hover-lift group">
                          <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-green-500/20 rounded-lg">
                              <Shield className="w-6 h-6 text-green-400" />
                            </div>
                            <span className="text-xs text-green-400 bg-green-500/10 px-3 py-1 rounded-full">
                              Active
                            </span>
                          </div>
                          <h3 className="text-2xl font-bold text-white mb-1">{subscription.plan_name}</h3>
                          <p className="text-gray-400 text-sm">Current Plan</p>
                        </div>

                        <div className="glass-card p-6 rounded-xl hover-lift group">
                          <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-blue-500/20 rounded-lg">
                              <Clock className="w-6 h-6 text-blue-400" />
                            </div>
                            <span className={`text-xs ${
                              Math.ceil((new Date(subscription.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) <= 3
                                ? 'text-red-400 bg-red-500/10'
                                : 'text-blue-400 bg-blue-500/10'
                            } px-3 py-1 rounded-full`}>
                              Expires in
                            </span>
                          </div>
                          <h3 className={`text-2xl font-bold mb-1 ${
                            Math.ceil((new Date(subscription.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) <= 3
                              ? 'text-red-400'
                              : 'text-white'
                          }`}>
                            {Math.ceil((new Date(subscription.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))}
                          </h3>
                          <p className="text-gray-400 text-sm">Days Remaining</p>
                          
                          {/* Aviso e botão de renovação */}
                          {Math.ceil((new Date(subscription.expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) <= 3 && (
                            <div className="mt-4 space-y-2">
                              <p className="text-red-400 text-sm animate-pulse">
                                Your plan is about to expire! Renew now to keep access.
                              </p>
                              <button
                                onClick={() => setShowCheckoutModal(true)}
                                className="w-full py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 group"
                              >
                                <span>Renew Plan</span>
                                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Features Section */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Logs Card */}
                        <div className="glass-card p-6 rounded-xl hover-lift group">
                          <div className="flex items-center space-x-4 mb-6">
                            <div className="p-3 bg-orange-500/20 rounded-lg">
                              <FileText className="w-6 h-6 text-orange-400" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-white">Logs</h3>
                              <p className="text-gray-400 text-sm">View all your logs</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => handleMenuClick('logs')} 
                            className="w-full py-3 px-4 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all duration-300 flex items-center justify-center space-x-2 group"
                          >
                            <span>View Logs</span>
                            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                          </button>
                          <div className="mt-4 flex items-center justify-center">
                            <span className="text-xs text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full">
                              Coming Soon: Logs System V2
                            </span>
                          </div>
                        </div>

                        {/* Security Card */}
                        <div className="glass-card p-6 rounded-xl hover-lift group">
                          <div className="flex items-center space-x-4 mb-6">
                            <div className="p-3 bg-red-500/20 rounded-lg">
                              <ShieldAlert className="w-6 h-6 text-red-400" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-white">Security</h3>
                              <p className="text-gray-400 text-sm">Protect your account (Recommended)</p>
                            </div>
                          </div>
                          <button 
                            onClick={() => setActiveSection('security')}
                            className="w-full py-3 px-4 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all duration-300 flex items-center justify-center space-x-2 group"
                          >
                            <span>Enable 2FA</span>
                            <Lock className="w-4 h-4 transform group-hover:scale-110 transition-transform" />
                          </button>
                          <div className="mt-4">
                            <div className="flex items-center space-x-2 text-sm text-gray-400">
                              <Shield className="w-4 h-4" />
                              <span>Status: Disabled</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="glass-card p-12 rounded-2xl hover-lift max-w-3xl mx-auto">
                      <div className="text-center space-y-8">
                        <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 mb-8">
                          <AlertCircle className="w-4 h-4 text-red-400" />
                          <span className="text-sm text-red-400">Plan Expired</span>
                        </div>
                        
                        <h3 className="text-3xl font-bold text-white mb-4">
                          Your Plan Has Expired
                        </h3>
                        
                        <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                          Your access to XXX Stealler features has been suspended because your plan expired. 
                          Renew now to continue using all functionalities!
                        </p>
                        
                        <div className="flex justify-center mt-8">
                          <button
                            onClick={() => setActiveSection('plan')}
                            className="group relative px-8 py-4 bg-red-500 text-white rounded-xl overflow-hidden hover:scale-105 transition-all duration-500 shadow-lg flex items-center space-x-3"
                          >
                            <span className="relative flex items-center justify-center space-x-2 font-semibold text-lg">
                              <Plus className="w-5 h-5" />
                              <span>Renew Now</span>
                              <Rocket className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                            </span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                          <div className="glass-card p-6 rounded-xl text-center group hover:border-red-500/40 border-red-500/20">
                            <Lock className="w-8 h-8 text-red-400 mx-auto mb-4" />
                            <h4 className="text-red-400 font-semibold mb-2">Access Blocked</h4>
                            <p className="text-gray-400">Renew your plan to regain access</p>
                          </div>
                          
                          <div className="glass-card p-6 rounded-xl text-center group hover:border-red-500/40 border-red-500/20">
                            <Shield className="w-8 h-8 text-red-400 mx-auto mb-4" />
                            <h4 className="text-red-400 font-semibold mb-2">Features Suspended</h4>
                            <p className="text-gray-400">All functionalities are blocked</p>
                          </div>
                          
                          <div className="glass-card p-6 rounded-xl text-center group hover:border-red-500/40 border-red-500/20">
                            <Clock className="w-8 h-8 text-red-400 mx-auto mb-4" />
                            <h4 className="text-red-400 font-semibold mb-2">Plan Expired</h4>
                            <p className="text-gray-400">Your access expired on {new Date(subscription.expires_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      case 'plan':
        return (
          <div className="space-y-8">
            {subscription ? (
              <div className="bg-black/40 rounded-xl p-8 border border-white/20 backdrop-blur-sm hover:border-white/40 transition-all duration-300 transform hover:scale-[1.01]">
                <h3 className="text-2xl font-bold text-white mb-8 bg-gradient-to-r from-white to-white/80 text-transparent bg-clip-text">
                  Subscription Details
                </h3>
                <div className="grid grid-cols-2 gap-8">
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 group">
                    <p className="text-gray-400 text-sm mb-2">Plan</p>
                    <p className="text-white text-xl font-semibold group-hover:text-white">
                      {subscription.plan_name}
                    </p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 group">
                    <p className="text-gray-400 text-sm mb-2">Status</p>
                    <p className="text-white text-xl font-semibold group-hover:text-white capitalize">
                      {subscription.status === 'active' ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 group">
                    <p className="text-gray-400 text-sm mb-2">Start Date</p>
                    <p className="text-white text-lg group-hover:text-white">
                      {new Date(subscription.started_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 group">
                    <p className="text-gray-400 text-sm mb-2">Expiration Date</p>
                    <p className="text-white text-lg group-hover:text-white">
                      {new Date(subscription.expires_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="text-center mb-12">
                  <h3 className="text-3xl font-bold text-white mb-4 bg-gradient-to-r from-white to-white/80 text-transparent bg-clip-text">
                    Choose Your Plan
                  </h3>
                  <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                    Select the plan that best suits your needs. Choose between Basic, Pro, or Ultra plans.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                  {plans.map(renderPlanCard)}
                </div>
              </div>
            )}
          </div>
        );

      case 'profile':
        return (
          <div className="space-y-6">
            <div className="bg-black/40 rounded-xl p-8 border border-white/20 backdrop-blur-sm hover:border-white/40 transition-all duration-300 transform hover:scale-[1.01]">
              <h3 className="text-2xl font-bold text-white mb-8 bg-gradient-to-r from-white to-white/80 text-transparent bg-clip-text">
                Profile Information
              </h3>
              <div className="space-y-6">
                <div className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 group">
                  <p className="text-gray-400 text-sm mb-2">Name</p>
                  <p className="text-white text-xl group-hover:text-white">
                    {user.user_metadata.full_name}
                  </p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 group">
                  <p className="text-gray-400 text-sm mb-2">E-mail</p>
                  <p className="text-white text-xl group-hover:text-white">
                    {user.email}
                  </p>
                </div>
              </div>
              <div className="mt-8 space-y-4">
                <button className="w-full bg-gradient-to-r from-white to-white/80 hover:from-white/90 hover:to-white/70 text-black px-6 py-3 rounded-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] font-medium shadow-lg shadow-white/20">
                  Change Password
                </button>
                <button className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 px-6 py-3 rounded-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] font-medium border border-red-500/20 hover:border-red-500/40">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        );

      case 'logs':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <LogsViewer key={refreshKey} />
            </div>
            <div className="lg:col-span-1">
              <BotConfig onSaveSuccess={() => setRefreshKey(prev => prev + 1)} />
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Discord Token Section */}
            <div className="glass-card p-8 rounded-xl hover-lift">
              <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-indigo-500/20 rounded-lg">
                  <User className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Discord Account</h3>
                  <p className="text-gray-400">Enable 2FA to prevent account recovery by grabbed user!</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-white/5 rounded-lg border border-white/10">
                  <div className="space-y-4">
                    <label className="block">
                      <span className="text-white font-medium mb-1 block">Discord Token</span>
                      <div className="relative">
                        <input 
                          type="password"
                          placeholder="Enter your Discord token"
                          value={discordToken}
                          onChange={(e) => setDiscordToken(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-transparent transition-all duration-300"
                        />
                        <button 
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                          onClick={() => {/* Toggle password visibility */}}
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      </div>
                    </label>

                    <label className="block">
                      <span className="text-white font-medium mb-1 block">Discord Password</span>
                      <div className="relative">
                        <input 
                          type="password"
                          placeholder="Enter account password"
                          value={discordPassword}
                          onChange={(e) => setDiscordPassword(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300"
                        />
                        <button 
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                          onClick={() => {/* Toggle password visibility */}}
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                      </div>
                    </label>

                    <p className="text-gray-400 text-sm mt-2">
                      Token will be secure and protected to prevent user invasions.
                    </p>

                    {error && (
                      <div className="mb-4 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
                        <p>{error}</p>
                      </div>
                    )}

                    <button 
                      onClick={handleEnable2FA}
                      disabled={loading || !discordToken || !discordPassword}
                      className="w-full py-3 bg-gradient-to-r from-blue-700 to-blue-800 hover:from-blue-800 hover:to-blue-900 text-white rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 group font-medium disabled:opacity-50"
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Shield className="w-5 h-5" />
                          <span>Enable 2FA</span>
                          <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-6 bg-white/5 rounded-lg border border-white/10">
                  <h4 className="text-lg font-semibold text-white mb-4">Which token should I use?</h4>
                  <div className="space-y-3 text-gray-400 text-sm">
                    <p>1. Check your grabbed user token in logs</p>
                    <p>2. use the user token you got</p>
                    <p>3. Make sure to use the most recent token</p>
                    <div className="mt-4">
                      <p className="text-red-400">
                        ⚠️ Never share Discord token with anyone else!
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative">
      <AnimatedBackground />
      
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />

      <div 
        className={`fixed inset-y-0 left-0 z-50 bg-black/80 backdrop-blur-sm transition-all duration-500 ease-in-out
          ${sidebarOpen ? 'w-64' : 'w-20'} border-r border-white/20`}
      >
        <div className="flex flex-col h-full">
          <button
            onClick={() => navigate('/')}
            className="p-6 flex items-center space-x-3 hover:opacity-80 transition-opacity group"
          >
            <img src="/vy.png" alt="XXX Stealler Logo" className="w-12 h-12 transform group-hover:scale-110 transition-transform" />
            <span className={`text-white font-bold transition-opacity duration-500 ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
              XXX Stealler
            </span>
          </button>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="absolute right-0 top-6 translate-x-1/2 bg-gradient-to-r from-white to-white/80 rounded-full p-2 text-white hover:from-white/90 hover:to-white/70 transition-all duration-300 hover:scale-110 active:scale-95 shadow-lg shadow-white/20"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          <div className="flex-1 py-6">
            <nav className="px-4 space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-300
                    ${item.id === activeSection
                      ? 'bg-gradient-to-r from-white to-white/80 text-black shadow-lg shadow-white/25' 
                      : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
                >
                  <item.icon className={`w-5 h-5 transition-transform duration-300 ${
                    item.id === activeSection ? 'scale-110' : ''
                  }`} />
                  <span className={`transition-opacity duration-500 ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
                    {item.label}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 border-t border-white/20">
            <div className={`flex items-center space-x-3 ${sidebarOpen ? '' : 'justify-center'}`}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white to-white/80 flex items-center justify-center flex-shrink-0 transition-transform duration-300 hover:scale-110 group">
                <span className="text-sm font-bold text-white group-hover:scale-110 transition-transform">
                  {user.user_metadata.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                </span>
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {user.user_metadata.full_name}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {user.email}
                  </p>
                </div>
              )}
              <button
                onClick={handleSignOut}
                className="text-gray-400 hover:text-white transition-all duration-300 p-2 rounded-lg hover:bg-white/50 hover:scale-110 active:scale-95"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={`flex-1 transition-all duration-500 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <header className="bg-black/50 backdrop-blur-sm border-b border-white/20">
          <div className="px-8 py-6">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-white/80 text-transparent bg-clip-text animate-gradient">
              {menuItems.find(item => item.id === activeSection)?.label}
            </h1>
          </div>
        </header>

        <main className="p-8">
          {renderContent()}
        </main>
      </div>

      {showCheckoutModal && selectedPlanForCheckout && (
        <CheckoutModal
          isOpen={showCheckoutModal}
          onClose={() => {
            setShowCheckoutModal(false);
            setSelectedPlanForCheckout(null);
          }}
          plan={selectedPlanForCheckout}
        />
      )}

      {showNameSearchModal && (
        <NameSearchModal
          isOpen={showNameSearchModal}
          onClose={() => setShowNameSearchModal(false)}
        />
      )}

      {showBackupCodes && (
        <BackupCodesModal
          isOpen={showBackupCodes}
          onClose={() => setShowBackupCodes(false)}
          backupCodes={backupCodes}
          newToken={newToken}
        />
      )}
    </div>
  );
}
