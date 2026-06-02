/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Plus, Search, Trash2, Calendar, X, Edit3, Bookmark, Sparkles 
} from 'lucide-react';
import { NoteItem } from '../types';

interface NotesPageProps {
  notes: NoteItem[];
  onAdd: (title: string, content?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, title: string, content?: string) => Promise<void>;
  loading: boolean;
}

export default function NotesPage({ notes, onAdd, onDelete, onUpdate, loading }: NotesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Note Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const startNewNote = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setError(null);
    setIsModalOpen(true);
  };

  const startEditNote = (note: NoteItem) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content || '');
    setError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('A title is required for your note.');
      return;
    }

    try {
      setSaving(true);
      if (editingNote) {
        await onUpdate(editingNote.id, title.trim(), content.trim() || undefined);
      } else {
        await onAdd(title.trim(), content.trim() || undefined);
      }
      setIsModalOpen(false);
      setTitle('');
      setContent('');
    } catch (err: any) {
      setError(err?.message || 'Failed to save note.');
    } finally {
      setSaving(false);
    }
  };

  // Filter local notes by search
  const filteredNotes = notes.filter(note => {
    const query = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(query) ||
      (note.content && note.content.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-8" id="notes-page-container">
      
      {/* HEADER CONTROLS BAR */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between" id="notes-controls">
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-400" />
          </span>
          <input
            type="text"
            placeholder="Search notes content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9.5 pr-4 text-xs font-semibold text-slate-700 placeholder-slate-400 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50 focus:bg-white"
          />
        </div>

        <div>
          <button
            onClick={startNewNote}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 px-5 text-xs font-semibold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:shadow-indigo-200 transition-all active:scale-98"
            id="new-note-trigger-btn"
          >
            <Plus className="h-4 w-4" /> New Note
          </button>
        </div>
      </section>

      {/* CANCEL/CREATE LISTING VIEWS */}
      <div id="notes-dashboard-gridbox">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400" id="notes-loading-state">
            <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
            <span className="text-xs font-semibold text-slate-705">Fetching personal notebook...</span>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white py-16 text-center" id="notes-empty-state">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
              <Bookmark className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-xs font-bold text-slate-900 font-sans">No Notes Registered</h3>
            <p className="mt-1.5 max-w-sm text-xs text-slate-500 px-4">
              {searchQuery 
                ? `We couldn't find any notebooks matching "${searchQuery}".` 
                : "Your personal notes collection is empty. Tap Create Note above to register one."
              }
            </p>
            {!searchQuery && (
              <button
                onClick={startNewNote}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-105 px-4 py-2 text-2xs font-semibold text-indigo-610 hover:bg-indigo-100/50 transition-all"
              >
                <Plus className="h-3.5 w-3.5" /> Start Writing
              </button>
            )}
          </div>
        ) : (
          <motion.div 
            layout 
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 font-sans"
            id="notes-grid-layout"
          >
            <AnimatePresence mode="popLayout">
              {filteredNotes.map(note => (
                <motion.div
                  layout
                  key={note.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => startEditNote(note)}
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-3xs hover:border-slate-300 hover:shadow-xs transition-shadow cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="rounded-lg bg-indigo-50 p-1.5 text-indigo-600">
                        <Bookmark className="h-4 w-4" />
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(note.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        title="Delete Permanently"
                      >
                        <Trash2 className="h-3.8 w-3.8" />
                      </button>
                    </div>

                    <div>
                      <h4 className="truncate text-xs font-bold text-slate-850" title={note.title}>
                        {note.title}
                      </h4>
                      {note.content && (
                        <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-2xs leading-relaxed text-slate-500 font-medium">
                          {note.content}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-50 pt-3 text-3xs text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                    <span className="rounded bg-slate-55 py-0.5 px-1.5 text-4xs font-bold text-slate-455 uppercase">
                      PERSISTED
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* NOTE CARD EDITOR MODAL: Zero browser prompts */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!saving) setIsModalOpen(false);
              }}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl z-10 border border-slate-100"
            >
              <form onSubmit={handleSubmit}>
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Edit3 className="h-4.2 w-4.2 text-slate-550" />
                    {editingNote ? 'Edit Sticky Note' : 'Create New Note'}
                  </h3>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-lg p-1 hover:bg-slate-150 transition-colors"
                  >
                    <X className="h-4.2 w-4.2 text-slate-450" />
                  </button>
                </div>

                <div className="space-y-4 p-6">
                  {error && (
                    <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-xs font-semibold text-rose-700">
                      {error}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-3s font-bold uppercase tracking-wider text-slate-400">Title</label>
                    <input
                      type="text"
                      disabled={saving}
                      placeholder="e.g. Weekly Standup Agenda"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-bold text-slate-800 placeholder-slate-350 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50"
                      autoFocus
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-3s font-bold uppercase tracking-wider text-slate-400">Content (Optional)</label>
                    <textarea
                      disabled={saving}
                      placeholder="Type your markdown-safe thought details or descriptions..."
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      rows={5}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-normal text-slate-800 placeholder-slate-350 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50 resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 bg-slate-50/50">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-slate-250 bg-white px-4 py-2 text-xs font-semibold text-slate-550 shadow-3xs hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 hover:shadow-indigo-200 transition-all active:scale-98 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Note'}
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
