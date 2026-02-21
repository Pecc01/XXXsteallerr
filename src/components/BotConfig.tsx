import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, Save, AlertCircle, Bot } from 'lucide-react';

export function BotConfig({ onSaveSuccess }: { onSaveSuccess?: () => void }) {
  const [botToken, setBotToken] = useState('');
  const [channelId, setChannelId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('discord_configs')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;

      if (data) {
        setBotToken(data.bot_token);
        setChannelId(data.channel_id);
      }
    } catch (err) {
      console.error('Erro ao carregar configurações:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      if (!botToken || !channelId) {
        setError('Preencha todos os campos');
        return;
      }

      // Ajustando a URL para apontar para o servidor backend
      const response = await fetch('http://localhost:3001/api/discord/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          botToken,
          channelId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao validar credenciais');
      }

      // Se chegou aqui, a conexão com o Discord está ok
      const { error: supabaseError } = await supabase
        .from('discord_configs')
        .upsert({
          user_id: user?.id,
          bot_token: botToken,
          channel_id: channelId,
          updated_at: new Date().toISOString()
        });

      if (supabaseError) throw supabaseError;

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      
      // Chama o callback de sucesso se existir
      if (onSaveSuccess) {
        onSaveSuccess();
      }

    } catch (err) {
      console.error('Erro ao salvar configurações:', err);
      setError(err instanceof Error ? err.message : 'Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-md mx-auto glass-card p-6 rounded-xl space-y-4">
      <div className="flex items-center space-x-3">
        <Bot className="w-6 h-6 text-purple-400" />
        <h3 className="text-xl font-bold text-white">Bot Settings</h3>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-center space-x-2 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-4 flex items-center space-x-2 text-green-400">
          <span>Settings saved successfully!</span>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Bot Token
          </label>
          <input
            type="password"
            value={botToken}
            onChange={(e) => setBotToken(e.target.value)}
            className="w-full px-4 py-2 bg-black/40 rounded-lg border border-gray-700 focus:border-purple-500 text-white"
            placeholder="Paste your bot token here"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">
            Channel ID
          </label>
          <input
            type="text"
            value={channelId}
            onChange={(e) => setChannelId(e.target.value)}
            className="w-full px-4 py-2 bg-black/40 rounded-lg border border-gray-700 focus:border-purple-500 text-white"
            placeholder="Channel ID for logs"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Save className="w-5 h-5" />
              <span>Save Settings</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
} 