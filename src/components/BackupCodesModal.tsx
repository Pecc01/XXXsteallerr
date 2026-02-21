import React from 'react';
import { X, Copy, Shield, Download } from 'lucide-react';

interface BackupCodesModalProps {
  isOpen: boolean;
  onClose: () => void;
  backupCodes: string[];
  newToken?: string;
}

export function BackupCodesModal({ isOpen, onClose, backupCodes, newToken }: BackupCodesModalProps) {
  if (!isOpen) return null;

  const handleCopyAll = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([backupCodes.join('\n')], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = 'discord_backup_codes.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-black w-full max-w-md rounded-2xl p-8 relative border border-white/20 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center space-x-4 mb-8">
          <div className="p-3 bg-white/10 rounded-lg">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">2FA Enabled!</h2>
            <p className="text-gray-400">Save your backup codes</p>
          </div>
        </div>

        <div className="bg-black rounded-lg p-6 mb-8 border border-white/10">
          <div className="grid grid-cols-2 gap-4">
            {backupCodes.map((code, index) => (
              <div key={index} className="bg-white/5 p-3 rounded-lg text-center font-mono text-white">
                {code}
              </div>
            ))}
          </div>
          
          {newToken && (
            <div className="mt-4 p-3 bg-white/5 rounded-lg">
              <p className="text-gray-400 text-sm mb-1">New Token:</p>
              <p className="font-mono text-white break-all">{newToken}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={handleCopyAll}
            className="flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-lg transition-colors"
          >
            <Copy className="w-5 h-5" />
            <span>Copy All</span>
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 text-white p-3 rounded-lg transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>Download</span>
          </button>
        </div>
      </div>
    </div>
  );
} 