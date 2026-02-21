import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Loader2, AlertCircle, ArrowLeft, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { UserManagementModal } from '../components/UserManagementModal';
import type { Profile } from '../types/database';

export function AdminPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    checkAdminAccess();
    loadData();
  }, []);

 const checkAdminAccess = async () => {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser();

  if (authError || !user) {
    navigate('/login');
    return;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)  
    .single();

  if (error) {
    console.error('Erro ao verificar admin:', error);
    navigate('/dashboard');
    return;
  }

  if (!data.is_admin) {
    navigate('/dashboard');
  }
};



  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name');

      if (usersError) throw usersError;
      setUsers(usersData || []);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while loading data');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Function to filter users
  const filteredUsers = users.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-12 h-12 text-gray-500 animate-spin" />
          <p className="text-gray-400 animate-pulse">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between bg-black/40 p-6 rounded-xl border border-gray-500/20 backdrop-blur-sm">
          <div>
            <div className="flex items-center space-x-4 mb-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2 group p-2 hover:bg-white/5 rounded-lg"
              >
                <ArrowLeft className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" />
                <span>Back to Dashboard</span>
              </button>
            </div>
            <h1 className="text-4xl font-bold text-white">
              Admin Panel
            </h1>
            <p className="text-gray-400">Manage system users</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6 text-red-400 animate-pulse">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-6 h-6 flex-shrink-0" />
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Users Section */}
        <div className="bg-black/40 rounded-xl p-6 border border-gray-500/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-500/10 rounded-lg">
                <Users className="w-6 h-6 text-gray-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">Users</h2>
                <p className="text-sm text-gray-400">Manage user accounts and permissions</p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative w-72">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 pl-10 bg-black/40 border border-gray-500/20 rounded-lg text-white placeholder-gray-500 focus:border-gray-500 focus:ring-2 focus:ring-gray-500/20 transition-all"
              />
              <Search className="w-5 h-5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 text-sm">
                  <th className="py-4">Name</th>
                  <th className="py-4">Email</th>
                  <th className="py-4">Role</th>
                  <th className="py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-500/10">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-gray-500/5 transition-colors">
                    <td className="py-4 text-white">{user.full_name}</td>
                    <td className="py-4 text-white">{user.email}</td>
                    <td className="py-4">
                      <span className={`px-4 py-1 rounded-full text-sm font-medium ${
                        user.is_admin
                          ? 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                          : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                      }`}>
                        {user.is_admin ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="py-4">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserModal(true);
                        }}
                        className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg shadow-gray-500/20"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedUser && (
        <UserManagementModal
          isOpen={showUserModal}
          onClose={() => {
            setShowUserModal(false);
            setSelectedUser(null);
          }}
          user={selectedUser}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}