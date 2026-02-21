import React from 'react';
import { X, Search, Database } from 'lucide-react';

interface NameSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NameSearchModal({ isOpen, onClose }: NameSearchModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-black/90 border border-white/10 rounded-2xl p-6 relative backdrop-blur-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
        
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-blue-500/20 rounded-lg">
            <Search className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Name Search</h2>
            <p className="text-gray-400 text-sm">Search across available databases</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Enter full name to search..."
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 pl-11 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
            />
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group text-left">
              <div className="flex items-center space-x-3 mb-2">
                <Database className="w-5 h-5 text-purple-400" />
                <span className="text-white font-medium">CADSUS</span>
              </div>
              <p className="text-gray-400 text-xs">National Health Card Database</p>
            </button>
            
            <button className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group text-left">
              <div className="flex items-center space-x-3 mb-2">
                <Database className="w-5 h-5 text-green-400" />
                <span className="text-white font-medium">SIPNI</span>
              </div>
              <p className="text-gray-400 text-xs">National Immunization Program</p>
            </button>
          </div>

          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            <p className="text-yellow-200 text-sm text-center">
              This feature requires a premium subscription with database access.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
