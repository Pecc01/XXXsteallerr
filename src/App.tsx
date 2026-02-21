import React, { useEffect, useState } from 'react';
import { 
  Cpu, 
  Gamepad2, 
  Zap, 
  Shield, 
  MonitorPlay, 
  Wifi, 
  Globe2, 
  ArrowRight, 
  Rocket, 
  ChevronRight, 
  Sparkles,
  Flame,
  Laptop,
  Cloud,
  Award,
  Database,
  Plus,
  RefreshCw,
  Wrench,
  Loader2
} from 'lucide-react';
import { MobileNav } from './components/MobileNav';
import { useNavigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';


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

function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const success = await authenticateDiscord();
        if (success) {
          navigate('/dashboard');
        } else {
          navigate('/auth?error=auth_failed');
        }
      } catch (error) {
        console.error('Erro na autenticação:', error);
        navigate('/auth?error=auth_failed');
      }
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto" />
        <p className="text-purple-400 animate-pulse">Conectando com Discord...</p>
      </div>
    </div>
  );
}

function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleStartNow = () => {
    navigate('/auth');
  };
  const handleOpenBuilder = () => {
    navigate('/builder');
  };

  const handleSelectPlan = (plan: string) => {
    window.open('https://discord.gg/vygang', '_blank');
  };

  return (
    <Routes>
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/" element={
        <div className="min-h-screen bg-black text-white relative">
          <AnimatedBackground />
          
          <nav className={`fixed w-full z-50 transition-all duration-500 ${
            isScrolled ? 'py-2 bg-black/80 backdrop-blur-lg' : 'py-4'
          }`}>
            <div className="container mx-auto px-4 md:px-6">
              <div className="glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-16 h-16 bg-transparent rounded-xl flex items-center justify-center transform hover:rotate-12 transition-all duration-300">
                      <img src="/vy.png" alt="xxxsteallerLogo" className="w-14 h-14" />
                    </div>
                    <span className="text-2xl font-bold gradient-text">XXX Stealler</span>
                  </div>
                  <div className="hidden md:flex space-x-8">
                    <NavLink href="#features">Services</NavLink>
                    <NavLink href="#advantages">Advantages</NavLink>
                    <NavLink href="#pricing">Plans</NavLink>
                  </div>

                  <div className="flex items-center space-x-4">
                    {user ? (
                      <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center space-x-3 hover-lift"
                      >
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
                          <span className="text-sm font-bold text-black">
                            {user.user_metadata.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-left hidden md:block">
                          <div className="text-sm font-semibold">{user.user_metadata.full_name}</div>
                          <div className="text-xs text-gray-400">{user.email}</div>
                        </div>
                      </button>
                    ) : (
                      <button
                        onClick={handleStartNow}
                        className="bg-white text-black hover:bg-gray-200 px-6 py-2.5 rounded-xl transition-all duration-500 flex items-center space-x-2 group hover:scale-105 shadow-lg font-medium"
                      >
                        <span>Login</span>
                        <Rocket className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </button>
                    )}
                    <button
                      onClick={handleOpenBuilder}
                      className="glass-button text-white px-4 py-2 rounded-xl hover:bg-white/10 transition-all duration-300"
                    >
                      Open Builder
                    </button>
                    <MobileNav isOpen={isMobileNavOpen} onToggle={() => setIsMobileNavOpen(!isMobileNavOpen)} />
                  </div>
                </div>
              </div>
            </div>
          </nav>

          <main className="relative z-10">
            <section className="pt-32 pb-20 overflow-hidden">
              <div className="container mx-auto px-4 md:px-6">
                <div className="max-w-4xl mx-auto text-center">
                  <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-gray-800 border border-gray-700 mb-8">
                    <Sparkles className="w-4 h-4 text-white" />
                    <span className="text-sm text-white">Version 2.0</span>
                  </div>
                  <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight">
                    <span className="text-white">XXX Stealler</span>
                  </h1>
                  <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto leading-relaxed">
                    Advanced stealer with powerful features. Simple and easy to use control panel.
                  </p>
                  <div className="flex flex-col md:flex-row justify-center gap-6">
                    <button 
                      onClick={handleStartNow}
                      className="group relative px-8 py-4 bg-white text-black rounded-xl overflow-hidden hover:scale-105 transition-all duration-500 shadow-lg"
                    >
                      <div className="absolute inset-0 bg-gray-200 transform -skew-x-12 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                      <span className="relative flex items-center justify-center space-x-2 font-semibold text-lg">
                        <span>Subscribe Now</span>
                        <Rocket className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                      </span>
                    </button>
                    <button 
                      onClick={() => document.getElementById('pricing').scrollIntoView()}
                      className="group px-8 py-4 border-2 border-white/50 hover:border-white rounded-xl transition-all duration-300 hover:scale-105"
                    >
                      <span className="flex items-center justify-center space-x-2 font-semibold text-lg">
                        <span>View Plans</span>
                        <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-20">
                  <StatCard number="FUD" label="Undetectable" icon={<Shield className="w-5 h-5 text-white" />} />
                  <StatCard number="24/7" label="Support" icon={<Cloud className="w-5 h-5 text-white" />} />
                  <StatCard number="100%" label="Success Rate" icon={<Database className="w-5 h-5 text-white" />} />
                  <StatCard number="2s" label="Execution" icon={<Zap className="w-5 h-5 text-white" />} />
                </div>
              </div>
            </section>

            <section id="features" className="py-20">
              <div className="container mx-auto px-4 md:px-6">
                <SectionHeader
                  title="Features"
                  subtitle="What does VyStealer offer? Discover the main functionalities."
                />
                <div className="grid md:grid-cols-3 gap-8">
                  <FeatureCard 
                    icon={<Database className="w-8 h-8 text-white" />}
                    title="Token Grabber"
                    description="Secure Discord token extraction with anti-delete protection"
                  />
                  <FeatureCard 
                    icon={<Zap className="w-8 h-8 text-white" />}
                    title="Password Recovery"
                    description="Retrieve stored credentials and session data"
                  />
                  <FeatureCard 
                    icon={<Shield className="w-8 h-8 text-white" />}
                    title="Anti-Debug"
                    description="Advanced protection against analysis and detection"
                  />
                </div>
              </div>
            </section>

            <section id="advantages" className="py-20">
              <div className="container mx-auto px-4 md:px-6">
                <SectionHeader
                  title="Advantages"
                  subtitle="Exclusive benefits that make VyStealer stand out"
                />
                <div className="grid md:grid-cols-3 gap-8">
                  <AdvantageCard 
                    icon={<Zap className="w-12 h-12 text-white" />}
                    title="Easy Setup"
                    description="Simple builder with one-click configuration"
                  />
                  <AdvantageCard 
                    icon={<Database className="w-12 h-12 text-white" />}
                    title="Secure Panel"
                    description="Protected dashboard to manage your logs"
                  />
                  <AdvantageCard 
                    icon={<Shield className="w-12 h-12 text-white" />}
                    title="Stealth Mode"
                    description="Runs silently without detection or alerts"
                  />
                </div>
              </div>
            </section>

            <section id="pricing" className="py-20">
              <div className="container mx-auto px-4 md:px-6">
                <SectionHeader
                  title="Prices"
                  subtitle="Choose your plan and start stealing Discord tokens, passwords and more with our advanced features. Undetectable and reliable."
                />
                <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                  <PriceCard
                    title="XXX - weekly"
                    price="$13"
                    features={{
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
                    }}
                    onSelect={() => handleSelectPlan("weekly")}
                  />
                  <PriceCard
                    title="XXX - monthly"
                    price="$32"
                    features={{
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
                      ]
                    }}
                    highlighted={true}
                    onSelect={() => handleSelectPlan("monthly")}
                  />
                  <PriceCard
                    title="XXX - Lifetime"
                    price="$70"
                    features={{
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
                    }}
                    onSelect={() => handleSelectPlan("Ultra")}
                  />
                </div>
              </div>
            </section>

            <section className="py-20">
              <div className="container mx-auto px-4 md:px-6">
                <div className="max-w-4xl mx-auto">
                  <div className="glass-card p-6 rounded-xl">
                    <button 
                      onClick={() => setIsChangelogOpen(!isChangelogOpen)}
                      className="w-full flex items-center justify-between text-left"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-white/10 rounded-lg">
                          <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">Changelog</h3>
                          <p className="text-gray-400 text-sm">See what's new in XXX Stealler</p>
                        </div>
                      </div>
                      <ChevronRight className={`w-5 h-5 transition-transform duration-300 ${isChangelogOpen ? 'rotate-90' : ''}`} />
                    </button>
                    
                    {isChangelogOpen && (
                      <div className="mt-6 space-y-6 animate-fadeIn">
                        {/* Latest Version */}
                        <div className="space-y-4">
                          <div className="flex items-center space-x-3">
                            <div className="px-3 py-1 bg-white/10 rounded-full text-sm text-white">v2.0.0</div>
                            <div className="text-gray-400 text-sm">Released on February 08, 2025</div>
                          </div>
                          <div className="space-y-3 pl-4 border-l border-white/10">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-green-400">
                                <Plus className="w-4 h-4" />
                                <span className="font-medium">New Features</span>
                              </div>
                              <ul className="space-y-1 text-gray-300 text-sm pl-6">
                                <li>Added advanced token protection system</li>
                                <li>Implemented new anti-debug features</li>
                                <li>Enhanced password recovery capabilities</li>
                              </ul>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-blue-400">
                                <RefreshCw className="w-4 h-4" />
                                <span className="font-medium">Improvements</span>
                              </div>
                              <ul className="space-y-1 text-gray-300 text-sm pl-6">
                                <li>Optimized stealer execution speed</li>
                                <li>Updated control panel</li>
                              </ul>
                            </div>


                            <div className="space-y-2">
                              <div className="flex items-center space-x-2 text-red-400">
                                <Wrench className="w-4 h-4" />
                                <span className="font-medium">Fixes</span>
                              </div>
                              <ul className="space-y-1 text-gray-300 text-sm pl-6">
                                <li>Fixed token grabber detection issues</li>
                                <li>Fixed various stability issues</li>
                                <li>Fixed ScreenViwer</li>
                              </ul>
                            </div>
                          </div>
                        </div>

                       
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </main>

          <footer className="relative z-10 py-8 border-t border-white/20">
            <div className="container mx-auto px-4 md:px-6">
              <div className="flex flex-col md:flex-row items-center justify-between">
                <div className="flex items-center space-x-2 mb-4 md:mb-0">
                  <div className="w-6 h-6 bg-transparent rounded-lg flex items-center justify-center">
                    <img src="/vy.png" alt="XXX Stealler Logo" className="w-4 h-4" />
                  </div>
                  <span className="text-lg font-bold text-white">XXX Stealler</span>
                </div>
                
                <div className="flex items-center space-x-6">
                  <a 
                    href="https://discord.gg/vygang" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"
                  >
                    <span>Discord</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <p className="text-gray-400 text-sm">
                  © 2025 XXX Stealler. All rights reserved.
                </p>
              </div>
            </div>
          </footer>
        </div>
      } />
    </Routes>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a 
      href={href} 
      className="hover:text-white/80 transition-colors flex items-center space-x-1 group font-medium"
    >
      <span>{children}</span>
      <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
    </a>
  );
}

function StatCard({ number, label, icon }: { number: string; label: string; icon: React.ReactNode }) {
  return (
    <div className="glass-card rounded-xl p-4 text-center hover-lift group">
      <div className="flex items-center justify-center space-x-2 mb-2">
        {icon}
        <span className="text-2xl font-bold text-white">{number}</span>
      </div>
      <p className="text-gray-400 text-sm">{label}</p>
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center mb-12">
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{title}</h2>
      <p className="text-gray-400 max-w-2xl mx-auto">{subtitle}</p>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="glass-card p-6 rounded-xl hover-lift group">
      <div className="mb-4 transform group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="text-xl font-semibold mb-2 group-hover:text-white transition-colors">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function AdvantageCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="glass-card p-8 rounded-xl text-center hover-lift group">
      <div className="mb-6 transform group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-2xl font-semibold mb-3 group-hover:text-white transition-colors">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function PriceCard({ title, price, features, highlighted = false, onSelect }: {
  title: string;
  price: string;
  features: { validity: string; specs: string[] };
  highlighted?: boolean;
  onSelect: () => void;
}) {
  return (
    <div className={`relative p-8 rounded-xl transition-all duration-500 hover-lift group ${
      highlighted 
        ? 'glass-card border-white shadow-lg shadow-white/20' 
        : 'glass-card'
    }`}>
      {/* destaque visual mantido sem selo */}
      <div className="relative">
        <h3 className="text-2xl font-semibold mb-2 group-hover:text-white transition-colors">{title}</h3>
        <div className="mb-2">
          <span className="text-4xl font-bold text-white">{price}</span>
          <span className="text-gray-400"></span>
        </div>
        <p className="text-white mb-6 text-sm">Validity: {features.validity}</p>
        <ul className="space-y-3 mb-8">
          {features.specs.map((feature, index) => (
            <li key={index} className="flex items-center text-gray-300 group-hover:text-white transition-colors">
              <Shield className="w-4 h-4 text-white mr-2" />
              {feature}
            </li>
          ))}
        </ul>
        <button
          onClick={onSelect}
          className={`w-full py-3 px-4 rounded-xl font-semibold transition-all duration-500 flex items-center justify-center space-x-2 group hover:scale-105 ${
            highlighted
              ? 'bg-white text-black hover:bg-gray-200'
              : 'glass-button text-white hover:bg-white/10'
          }`}
        >
          <span>Choose Plan</span>
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}

export default App;
