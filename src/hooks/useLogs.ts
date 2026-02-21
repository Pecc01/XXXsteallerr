import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface DiscordEmbed {
  title?: string;
  description?: string;
  color?: number;
  fields?: Array<{
    name: string;
    value: string;
    inline?: boolean;
  }>;
  thumbnail?: {
    url: string;
  };
}

interface DiscordMessage {
  id: string;
  content: string;
  timestamp: string;
  attachments: Array<{
    url: string;
    filename: string;
    content_type?: string;
  }>;
  embeds: DiscordEmbed[];
  author: {
    username: string;
    avatar_url?: string;
  };
}

export function useLogs() {
  const [logs, setLogs] = useState<DiscordMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null); // Reset error state before fetching
      
      // Fetch user's Discord config
      const { data: config, error: configError } = await supabase
        .from('discord_configs')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (configError) {
        setError('Discord settings not found');
        return; // Return early instead of throwing
      }

      // Fetch logs through backend
      const response = await fetch(`http://localhost:3001/api/logs?botToken=${config.bot_token}&channelId=${config.channel_id}`);
      
      if (!response.ok) {
        setError('Failed to fetch logs');
        return;
      }
      
      const data = await response.json();
      setLogs(Array.isArray(data) ? data : []);
      
    } catch (err) {
      console.error('Error fetching Discord logs:', err);
      setError('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    // Update logs every 30 seconds
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, [user?.id]);

  return { logs, loading, error, refetch: fetchLogs };
} 