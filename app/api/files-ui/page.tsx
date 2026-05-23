'use client';

import { useEffect, useState } from 'react';
import { FileIcon, FolderIcon, RefreshCw } from 'lucide-react';

interface FileItem {
  name: string;
  type: 'file' | 'directory';
  path: string;
  size?: number;
  modified?: string;
}

interface FileListResponse {
  path: string;
  files: FileItem[];
}

export default function FilesUIPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState('.');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFiles(currentPath);
  }, [currentPath]);

  const fetchFiles = async (path: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/files?dir=${encodeURIComponent(path)}`);
      if (!response.ok) throw new Error('Failed to fetch files');
      const data: FileListResponse = await response.json();
      setFiles(data.files);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleFolderClick = (path: string) => {
    setCurrentPath(path);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    return date.toLocaleDateString('id-ID', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatSize = (size?: number) => {
    if (!size) return '';
    if (size < 1024) return `${size}B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)}KB`;
    return `${(size / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">📁 File Browser</h1>
            <p className="text-slate-400">ONEMISSION OS Project Files</p>
          </div>
          <button
            onClick={() => fetchFiles(currentPath)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>

        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-400">
          <button
            onClick={() => setCurrentPath('.')}
            className="hover:text-blue-400 transition"
          >
            Root
          </button>
          {currentPath !== '.' && (
            <>
              <span>/</span>
              <span className="text-slate-300">{currentPath}</span>
            </>
          )}
        </div>

        {/* File List */}
        <div className="bg-slate-800/50 backdrop-blur rounded-lg border border-slate-700/50 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-400">
              <div className="animate-spin mb-4">⏳</div>
              Loading files...
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-400">
              Error: {error}
            </div>
          ) : files.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              No files found
            </div>
          ) : (
            <div className="divide-y divide-slate-700/30">
              <div className="grid grid-cols-12 gap-4 p-4 bg-slate-900/50 sticky top-0 font-semibold text-slate-300 text-sm">
                <div className="col-span-6">Name</div>
                <div className="col-span-3">Modified</div>
                <div className="col-span-3 text-right">Size</div>
              </div>

              {files.map((file) => (
                <div
                  key={file.path}
                  className="grid grid-cols-12 gap-4 p-4 hover:bg-slate-700/20 transition cursor-pointer items-center group"
                  onClick={() =>
                    file.type === 'directory' && handleFolderClick(file.path)
                  }
                >
                  {/* Name Column */}
                  <div className="col-span-6 flex items-center gap-3">
                    {file.type === 'directory' ? (
                      <>
                        <FolderIcon
                          size={20}
                          className="text-blue-400 flex-shrink-0"
                        />
                        <span className="text-blue-300 group-hover:text-blue-200 font-medium">
                          {file.name}
                        </span>
                      </>
                    ) : (
                      <>
                        <FileIcon
                          size={20}
                          className="text-slate-400 flex-shrink-0"
                        />
                        <span className="text-slate-200 group-hover:text-white">
                          {file.name}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Modified Column */}
                  <div className="col-span-3 text-slate-400 text-sm">
                    {formatDate(file.modified)}
                  </div>

                  {/* Size Column */}
                  <div className="col-span-3 text-right text-slate-400 text-sm">
                    {formatSize(file.size)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="mt-6 flex gap-4 text-sm">
          <div className="bg-slate-800/50 px-4 py-2 rounded border border-slate-700/50 text-slate-400">
            📄 Files: {files.filter((f) => f.type === 'file').length}
          </div>
          <div className="bg-slate-800/50 px-4 py-2 rounded border border-slate-700/50 text-slate-400">
            📁 Folders: {files.filter((f) => f.type === 'directory').length}
          </div>
        </div>
      </div>
    </div>
  );
}
