import { supabase } from './supabase';

export async function authenticateDiscord(): Promise<boolean> {
  try {
    // Check if we have an active session
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return false;
    }

    if (session) {
      return true;
    }

    // Handle OAuth callback (Supabase handles the hash parsing automatically usually,
    // but we can check if we just returned from a redirect)
    // In a real flow, supabase.auth.onAuthStateChange would catch the sign-in event.
    
    // For now, if no session, we return false
    return false;
  } catch (error) {
    console.error('Discord auth unexpected error:', error);
    return false;
  }
}
