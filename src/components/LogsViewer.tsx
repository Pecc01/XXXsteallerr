import React from 'react';
import { Shield, AlertCircle, Clock, User, Globe, Database, FileText, Image, Link, Download, Loader2 } from 'lucide-react';
import { useLogs } from '../hooks/useLogs';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function LogsViewer() {
  const { logs, loading, error } = useLogs();

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-center space-x-2 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Logs</p>
              <h4 className="text-2xl font-bold text-white mt-1">{logs.length}</h4>
            </div>
            <Database className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-xl p-4">
        <div className="space-y-4">
          {logs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-white/5 rounded-lg transition-colors border border-white/10">
              {/* Header */}
              <div className="flex items-center space-x-3 mb-2">
                {log.author.avatar_url ? (
                  <img src={log.author.avatar_url} alt="" className="w-8 h-8 rounded-full" />
                ) : (
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
                <div>
                  <span className="font-medium text-white">{log.author.username}</span>
                  <p className="text-xs text-gray-500">
                    {format(new Date(log.timestamp), "d 'de' MMMM 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
              </div>

              {/* Content */}
              {log.content && (
                <p className="text-gray-300 mt-2 break-words">{log.content}</p>
              )}

              {/* Attachments */}
              {log.attachments?.length > 0 && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {log.attachments.map((attachment, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded bg-white/5 hover:bg-white/10 transition-colors">
                      <div className="flex items-center space-x-2 flex-1 min-w-0">
                        {attachment.content_type?.startsWith('image/') ? (
                          <Image className="w-4 h-4 text-white flex-shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-white flex-shrink-0" />
                        )}
                        <span className="text-sm text-gray-400 truncate">{attachment.filename}</span>
                      </div>
                      <div className="flex items-center space-x-2 ml-2">
                        <a
                          href={attachment.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 hover:bg-white/10 rounded transition-colors"
                        >
                          <Link className="w-4 h-4 text-white" />
                        </a>
                        <button
                          onClick={() => handleDownload(attachment.url, attachment.filename)}
                          className="p-1 hover:bg-white/10 rounded transition-colors"
                        >
                          <Download className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Embeds */}
              {log.embeds?.map((embed, index) => (
                <div key={index} className="mt-3 border-l-4 border-white bg-white/5 p-3 rounded">
                  {embed.title && (
                    <h4 className="font-medium text-white">{embed.title}</h4>
                  )}
                  {embed.description && (
                    <p className="text-gray-300 mt-1 text-sm">{embed.description}</p>
                  )}
                  {embed.fields?.length > 0 && (
                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {embed.fields.map((field, fieldIndex) => (
                        <div key={fieldIndex} className="space-y-1">
                          <p className="text-xs font-medium text-gray-400">{field.name}</p>
                          <p className="text-sm text-gray-300">{field.value}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}