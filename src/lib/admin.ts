import { supabase } from './supabase';
import type { Profile, GCPInstance, Subscription } from '../types/database';

export async function listUsers(): Promise<Profile[]> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        subscriptions:subscriptions!subscriptions_user_id_fkey (
          id,
          status,
          plan_name,
          started_at,
          expires_at
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao listar usuários:', error);
      throw error;
    }

    return data ?? [];
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    throw new Error('Falha ao carregar lista de usuários');
  }
}

export async function assignInstanceToUser(instanceId: string, userId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('gcp_instances')
      .update({ user_id: userId })
      .eq('instance_id', instanceId);

    if (error) throw error;
  } catch (error) {
    console.error('Error assigning instance:', error);
    throw new Error('Failed to assign instance to user');
  }
}

export async function unassignInstance(instanceId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('gcp_instances')
      .update({ user_id: null })
      .eq('instance_id', instanceId);

    if (error) throw error;
  } catch (error) {
    console.error('Error unassigning instance:', error);
    throw new Error('Failed to unassign instance');
  }
}

export async function createSubscription(
  userId: string,
  planName: string,
  durationDays: number
): Promise<void> {
  try {
    // Desativa qualquer assinatura ativa
    const { error: disableError } = await supabase
      .from('subscriptions')
      .update({ status: 'inactive' })
      .eq('user_id', userId)
      .eq('status', 'active');

    if (disableError) throw disableError;

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + durationDays);

    const { error: insertError } = await supabase
      .from('subscriptions')
      .insert({
        user_id: userId,
        plan_name: planName,
        status: 'active',
        started_at: new Date().toISOString(),
        expires_at: expiresAt.toISOString()
      });

    if (insertError) {
  console.error(insertError);
  throw insertError;
}


  } catch (error) {
    console.error('Error managing subscription:', error);
    throw new Error('Failed to manage subscription');
  }
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from('subscriptions')
      .update({ status: 'inactive' })
      .eq('id', subscriptionId);

    if (error) throw error;

  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw new Error('Failed to cancel subscription');
  }
}

export async function updateUserAdmin(userId: string, isAdmin: boolean): Promise<void> {
  try {
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: isAdmin })
      .eq('id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating user admin status:', error);
    throw new Error('Failed to update user admin status');
  }
}