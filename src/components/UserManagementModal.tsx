import React, { useState } from 'react';
import { X, Loader2, AlertCircle, CheckCircle2, Package } from 'lucide-react';
import type { Profile } from '../types/database';
import { updateUserAdmin } from '../lib/admin';
import { supabase } from '../lib/supabase';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: Profile;
  onSuccess: () => void;
}

interface Plan {
  name: string;
  price: string;
  days: number;
}

const plans: Plan[] = [
  { name: 'weekly', price: '$13', days: 7 },
  { name: 'monthly', price: '$32', days: 30 },
  { name: 'Lifetime', price: '$70', days: 36500 } 
];

export function UserManagementModal({ isOpen, onClose, user, onSuccess }: UserManagementModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleToggleAdmin = async () => {
    try {
      setLoading(true);
      setError(null);
      await updateUserAdmin(user.id, !user.is_admin);
      setSuccessMessage('Admin status updated successfully!');
      onSuccess();
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update admin status');
    } finally {
      setLoading(false);
    }
  };

  const handlePlanChange = async (plan: Plan) => {
    try {
      setLoading(true);
      setError(null);

      const now = new Date();
      const expiresAt = new Date(now.getTime() + plan.days * 24 * 60 * 60 * 1000);

      const { error: subscriptionError } = await supabase

        await supabase
  .from('subscriptions')
  .update({ status: 'inactive' })
  .eq('user_id', user.id)
  .eq('status', 'active');

await supabase
  .from('subscriptions')
  .insert({
    user_id: user.id,
    plan_name: plan.name.toLowerCase(),
    status: 'active',
    started_at: now.toISOString(),
    expires_at: expiresAt.toISOString(),
  });



      if (subscriptionError) throw subscriptionError;

      setSelectedPlan(plan.name);
      setSuccessMessage('Plan updated successfully!');
      onSuccess();
      setTimeout(() => {
        setSuccessMessage(null);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update plan');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-lg z-50 flex items-center justify-center p-4">
      <div className="bg-black/80 w-full max-w-md rounded-2xl p-6 relative border border-gray-800 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0">
            <span className="text-lg font-bold text-white">
              {user.full_name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-white truncate">{user.full_name}</h2>
            <p className="text-gray-400 truncate">{user.email}</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-center space-x-3 text-red-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 bg-green-500/10 border border-green-500/50 rounded-xl flex items-center space-x-3 text-green-400">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{successMessage}</p>
          </div>
        )}

        <div className="space-y-4">
          <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">User Status</h3>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Access Level</span>
              <span className={`px-3 py-1 rounded-full text-sm ${
                user.is_admin 
                  ? 'bg-gray-500/20 text-gray-300 border border-gray-500/30'
                  : 'bg-gray-700/50 text-gray-400 border border-gray-600/30'
              }`}>
                {user.is_admin ? 'Admin' : 'User'}
              </span>
            </div>
          </div>

          <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Available Plans
            </h3>
            <div className="space-y-3">
              {plans.map((plan) => (
                <button
                  key={plan.name}
                  onClick={() => handlePlanChange(plan)}
                  disabled={loading}
                  className={`w-full px-4 py-3 rounded-xl flex items-center justify-between ${
                    selectedPlan === plan.name
                      ? 'bg-gray-700 border-gray-600'
                      : 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/50'
                  } border transition-all duration-300`}
                >
                  <div className="flex flex-col items-start">
                    <span className="text-white font-medium capitalize">{plan.name}</span>
                    <span className="text-gray-400 text-sm">{plan.days} days</span>
                  </div>
                  <span className="text-gray-400">{plan.price}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleToggleAdmin}
            disabled={loading}
            className={`w-full px-4 py-3 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
              user.is_admin
                ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20'
                : 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-700'
            }`}
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            ) : (
              user.is_admin ? 'Remove Admin' : 'Make Admin'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
