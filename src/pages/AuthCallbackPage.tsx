import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authenticateDiscord } from '../lib/discord';
import { Loader2 } from 'lucide-react';

export default function AuthCallbackPage() {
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