/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Folder, FileText, Plus, Search, Trash2, Tag, 
  Database, Info, X, HardDrive, Filter, FolderPlus, FilePlus
} from 'lucide-react';
import { FileItem, FolderItem } from '../types';

interface FilesPageProps {
  files: FileItem[];
  folders: FolderItem[];
  onCreateFolder: (name: string) => Promise<void>;
  onCreateFile: (name: string, size: number, folderId?: string) => Promise<void>;
  onDeleteFile: (id: string) => Promise<void>;
  onDeleteFolder: (id: string) => Promise<void>;
  loading: boolean;
}

export default function FilesPage({
  files,
  folders,
  onCreateFolder,
  onCreateFile,
  onDeleteFile,
  onDeleteFolder,
  loading,
}: FilesPageProps) {
  // Navigation & Filtering
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Folder Modal States
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [folderError, setFolderError] = useState<string | null>(null);
  const [folderSaving, setFolderSaving] = useState(false);

  // File Modal States
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileSizeStr, setFileSizeStr] = useState('');
  const [fileFolderId, setFileFolderId] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileSaving, setFileSaving] = useState(false);

  // Submit operations
  const handleCreateFolderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFolderError(null);

    if (!folderName.trim()) {
      setFolderError('Folder name is required.');
      return;
    }

    try {
      setFolderSaving(true);
      await onCreateFolder(folderName.trim());
      setFolderName('');
      setIsFolderModalOpen(false);
    } catch (err: any) {
      setFolderError(err?.message || 'Failed to create folder.');
    } finally {
      setFolderSaving(false);
    }
  };

  const handleCreateFileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFileError(null);

    if (!fileName.trim()) {
      setFileError('File name is required.');
      return;
    }

    const size = parseInt(fileSizeStr, 10);
    if (isNaN(size) || size < 0) {
      setFileError('Please provide a valid non-negative file size.');
      return;
    }

    try {
      setFileSaving(true);
      await onCreateFile(fileName.trim(), size, fileFolderId || undefined);
      setFileName('');
      setFileSizeStr('');
      setFileFolderId('');
      setIsFileModalOpen(false);
    } catch (err: any) {
      setFileError(err?.message || 'Failed to register file.');
    } finally {
      setFileSaving(false);
    }
  };

  // Helper file format sizes
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Calculate Metrics
  const totalStorageSize = useMemo(() => {
    return files.reduce((acc, f) => acc + f.size, 0);
  }, [files]);

  const filteredFiles = useMemo(() => {
    return files.filter(f => {
      const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFolder = selectedFolderId === 'all' 
        ? true 
        : selectedFolderId === 'root' 
          ? !f.folderId 
          : f.folderId === selectedFolderId;
      return matchesSearch && matchesFolder;
    });
  }, [files, searchQuery, selectedFolderId]);

  return (
    <div className="space-y-8" id="files-page-container">
      
      {/* STORAGE STATS BAR */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3" id="files-stats-grid">
        <div className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-650">
            <HardDrive className="h-5 w-5" />
          </div>
          <span className="mt-4 text-2xs font-bold uppercase tracking-wider text-slate-405">Total Storage</span>
          <span className="text-xl font-bold font-sans text-indigo-650 mt-1">{formatSize(totalStorageSize)}</span>
        </div>

        <div className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-650">
            <Folder className="h-5 w-5" />
          </div>
          <span className="mt-4 text-2xs font-bold uppercase tracking-wider text-slate-405">Folders Available</span>
          <span className="text-xl font-bold font-sans text-slate-900 mt-1">{folders.length}</span>
        </div>

        <div className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-650">
            <FileText className="h-5 w-5" />
          </div>
          <span className="mt-4 text-2xs font-bold uppercase tracking-wider text-slate-405">Files Tracked</span>
          <span className="text-xl font-bold font-sans text-slate-900 mt-1">{files.length}</span>
        </div>
      </section>

      {/* DASHBOARD BAR - Search & Explicit Buttons */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between" id="files-controls">
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-400" />
          </span>
          <input
            type="text"
            placeholder="Search within your File Vault..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9.5 pr-4 text-xs font-semibold text-slate-700 placeholder-slate-400 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setFolderError(null);
              setIsFolderModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            id="new-folder-trigger-btn"
          >
            <FolderPlus className="h-4 w-4 text-indigo-600" />
            New Folder
          </button>
          
          <button
            onClick={() => {
              setFileError(null);
              setIsFileModalOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 px-4 text-xs font-semibold text-white hover:bg-indigo-700 shadow-md shadow-indigo-100"
            id="add-file-trigger-btn"
          >
            <FilePlus className="h-4 w-4" />
            Add File
          </button>
        </div>
      </section>

      {/* FOLDER FILTER CHIPS */}
      <div className="flex flex-wrap items-center gap-2" id="folder-filtering-tabs">
        <button
          onClick={() => setSelectedFolderId('all')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold select-none cursor-pointer border transition-all duration-250 outline-none ${
            selectedFolderId === 'all'
              ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100'
              : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-600 hover:bg-indigo-50/50 hover:text-indigo-600'
          }`}
        >
          <span>All Folders</span>
          <span className={`rounded-full px-1.5 py-0.5 text-3xs font-bold leading-none ${
            selectedFolderId === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
          }`}>
            {files.length}
          </span>
        </button>

        <button
          onClick={() => setSelectedFolderId('root')}
          className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold select-none cursor-pointer border transition-all duration-250 outline-none ${
            selectedFolderId === 'root'
              ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100'
              : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-600 hover:bg-indigo-50/50 hover:text-indigo-600'
          }`}
        >
          <span>Uncategorized</span>
          <span className={`rounded-full px-1.5 py-0.5 text-3xs font-bold leading-none ${
            selectedFolderId === 'root' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
          }`}>
            {files.filter(f => !f.folderId).length}
          </span>
        </button>

        {folders.map(folder => {
          const folderFilesCount = files.filter(f => f.folderId === folder.id).length;
          return (
            <button
              key={folder.id}
              onClick={() => setSelectedFolderId(folder.id)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold select-none cursor-pointer border transition-all duration-250 outline-none ${
                selectedFolderId === folder.id
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-55/60 hover:text-indigo-605'
              }`}
            >
              <span className="flex items-center gap-1">
                <Folder className="h-3 w-3" />
                {folder.name}
              </span>
              <span className={`rounded-full px-1.5 py-0.5 text-3xs font-bold leading-none ${
                selectedFolderId === folder.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {folderFilesCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* DIRECTORY LISTINGS (FOLDERS & FILES) */}
      <div id="dir-listings-main">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400" id="files-loading-state">
            <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
            <span className="text-xs font-semibold text-slate-705">Scanning Personal Cloud storage...</span>
          </div>
        ) : (folders.length === 0 && files.length === 0) ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white py-16 text-center" id="files-empty-state">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
              <Database className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-xs font-bold text-slate-900 font-sans">No Storage Contents</h3>
            <p className="mt-1.5 max-w-sm text-xs text-slate-500 px-4">
              Your File Vault is currently empty. Make your first Folder or Add File metadata card to secure it.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Folder section (Only display when visualizing "All Folders" and they exist) */}
            {selectedFolderId === 'all' && folders.length > 0 && (
              <div className="space-y-3" id="folders-grid-wrapper">
                <h3 className="text-2xs font-extrabold tracking-wider uppercase text-slate-400 font-sans flex items-center gap-1">
                  <Folder className="h-3 w-3" /> Group Folders ({folders.length})
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {folders.map(folder => {
                    const count = files.filter(f => f.folderId === folder.id).length;
                    return (
                      <div
                        key={folder.id}
                        onClick={() => setSelectedFolderId(folder.id)}
                        className="group flex items-center justify-between cursor-pointer rounded-2xl border border-slate-100 bg-white p-4 shadow-3xs hover:border-slate-300 hover:shadow-xs transition-shadow"
                      >
                        <div className="flex items-center gap-3 w-3/4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <Folder className="h-5 w-5 fill-indigo-100" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="truncate text-xs font-bold text-slate-800">{folder.name}</span>
                            <span className="text-3xs font-semibold text-slate-400 font-mono uppercase">{count} Files</span>
                          </div>
                        </div>

                        {/* Delete Folder */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteFolder(folder.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          title="Delete Folder"
                        >
                          <Trash2 className="h-3.8 w-3.8" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Folder context indicator */}
            {selectedFolderId !== 'all' && (
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500" id="folder-context-header">
                <span className="cursor-pointer text-indigo-600 hover:underline" onClick={() => setSelectedFolderId('all')}>
                  All Folders
                </span>
                <span>/</span>
                <span className="text-slate-805">
                  {selectedFolderId === 'root' ? 'Uncategorized' : (folders.find(fd => fd.id === selectedFolderId)?.name || 'Folder View')}
                </span>
              </div>
            )}

            {/* Files collection */}
            <div className="space-y-3" id="files-grid-wrapper">
              <h3 className="text-2xs font-extrabold tracking-wider uppercase text-slate-400 font-sans flex items-center gap-1">
                <FileText className="h-3 w-3" /> Encrypted Documents ({filteredFiles.length})
              </h3>

              {filteredFiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-10 text-center">
                  <h4 className="text-2xs font-bold text-slate-500">No files registered here</h4>
                  <p className="text-3xs text-slate-405 mt-1 max-w-sm px-4">
                    There are no documents matching this directory filtering criteria. Add one using the file trigger.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {filteredFiles.map(file => {
                    const assocFolder = folders.find(f => f.id === file.folderId);
                    return (
                      <div
                        key={file.id}
                        className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-3xs hover:border-slate-300 hover:shadow-xs transition-shadow"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-650">
                              <FileText className="h-4.8 w-4.8" />
                            </div>
                            <button
                              onClick={() => onDeleteFile(file.id)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-450 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                              title="Delete File Permanently"
                            >
                              <Trash2 className="h-3.8 w-3.8" />
                            </button>
                          </div>

                          <div className="min-w-0">
                            <h4 className="truncate text-xs font-bold text-slate-800" title={file.name}>{file.name}</h4>
                            <div className="mt-1.2 flex flex-wrap items-center gap-1">
                              {assocFolder && (
                                <span className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-1 py-0.5 font-sans text-4xs font-bold text-amber-700">
                                  <Folder className="h-2 w-2" /> {assocFolder.name}
                                </span>
                              )}
                              <span className="font-mono text-3xs text-slate-400 font-semibold uppercase">{formatSize(file.size)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-50 pt-2 text-3xs text-slate-400 font-mono">
                          <span>{new Date(file.createdAt).toLocaleDateString()}</span>
                          <span className="rounded bg-slate-55 py-0.5 px-1.5 text-4xs font-bold text-slate-450 uppercase">
                            ENCRYPTED
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}
      </div>

      {/* NEW FOLDER IN-APP MODAL: Zero browser prompts */}
      <AnimatePresence>
        {isFolderModalOpen && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!folderSaving) setIsFolderModalOpen(false);
              }}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl z-10 border border-slate-100"
            >
              <form onSubmit={handleCreateFolderSubmit}>
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <FolderPlus className="h-4.2 w-4.2 text-slate-550" />
                    Create New Folder
                  </h3>
                  <button
                    type="button"
                    disabled={folderSaving}
                    onClick={() => setIsFolderModalOpen(false)}
                    className="rounded-lg p-1 hover:bg-slate-150 transition-colors"
                  >
                    <X className="h-4.2 w-4.2 text-slate-450" />
                  </button>
                </div>

                <div className="space-y-4 p-6">
                  {folderError && (
                    <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-xs font-semibold text-rose-700">
                      {folderError}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-3s font-bold uppercase tracking-wider text-slate-400">Folder Name</label>
                    <input
                      type="text"
                      disabled={folderSaving}
                      placeholder="e.g. Invoices"
                      value={folderName}
                      onChange={(e) => setFolderName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-bold text-slate-800 placeholder-slate-350 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 bg-slate-50/50">
                  <button
                    type="button"
                    disabled={folderSaving}
                    onClick={() => setIsFolderModalOpen(false)}
                    className="rounded-xl border border-slate-250 bg-white px-4 py-2 text-xs font-semibold text-slate-550 shadow-3xs hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={folderSaving}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 hover:shadow-indigo-200 transition-all active:scale-98 disabled:opacity-50"
                  >
                    {folderSaving ? 'Creating...' : 'Create Folder'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD FILE IN-APP MODAL: Zero browser prompts */}
      <AnimatePresence>
        {isFileModalOpen && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!fileSaving) setIsFileModalOpen(false);
              }}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl z-10 border border-slate-100"
            >
              <form onSubmit={handleCreateFileSubmit}>
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <FilePlus className="h-4.2 w-4.2 text-slate-550" />
                    Register File Metadata
                  </h3>
                  <button
                    type="button"
                    disabled={fileSaving}
                    onClick={() => setIsFileModalOpen(false)}
                    className="rounded-lg p-1 hover:bg-slate-150 transition-colors"
                  >
                    <X className="h-4.2 w-4.2 text-slate-450" />
                  </button>
                </div>

                <div className="space-y-4 p-6">
                  {fileError && (
                    <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-xs font-semibold text-rose-700">
                      {fileError}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-3s font-bold uppercase tracking-wider text-slate-400">File Name</label>
                    <input
                      type="text"
                      disabled={fileSaving}
                      placeholder="e.g. tax_return.pdf"
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-bold text-slate-800 placeholder-slate-350 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50"
                      autoFocus
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-3s font-bold uppercase tracking-wider text-slate-400">File Size (Bytes)</label>
                      <input
                        type="number"
                        disabled={fileSaving}
                        placeholder="e.g. 102400"
                        value={fileSizeStr}
                        onChange={(e) => setFileSizeStr(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-bold text-slate-800 placeholder-slate-350 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-3s font-bold uppercase tracking-wider text-slate-400">Folder</label>
                      <select
                        disabled={fileSaving}
                        value={fileFolderId}
                        onChange={(e) => setFileFolderId(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-semibold text-slate-705 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50"
                      >
                        <option value="">(None - Root Collection)</option>
                        {folders.map(f => (
                          <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 bg-slate-50/50">
                  <button
                    type="button"
                    disabled={fileSaving}
                    onClick={() => setIsFileModalOpen(false)}
                    className="rounded-xl border border-slate-250 bg-white px-4 py-2 text-xs font-semibold text-slate-550 shadow-3xs hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={fileSaving}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 hover:shadow-indigo-200 transition-all active:scale-98 disabled:opacity-50"
                  >
                    {fileSaving ? 'Registering...' : 'Register File'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
