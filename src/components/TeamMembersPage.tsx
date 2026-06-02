/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserPlus, Users, Trash2, Shield, Calendar, X, CheckSquare, Sparkles } from 'lucide-react';
import { TeamMemberItem } from '../types';

interface TeamMembersPageProps {
  members: TeamMemberItem[];
  onAdd: (name: string, role: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  loading: boolean;
}

export default function TeamMembersPage({ members, onAdd, onDelete, loading }: TeamMembersPageProps) {
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Developer');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please provide a valid member name.');
      return;
    }

    try {
      setSaving(true);
      await onAdd(name.trim(), role);
      
      // Clean states
      setName('');
      setRole('Developer');
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to save member.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8" id="team-members-page-container">
      
      {/* Upper banner section */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between" id="members-controls">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-650">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-sans text-sm font-bold text-slate-900 md:text-base">Team Members</h2>
            <p className="text-xs text-slate-400">Manage and coordinate with authorized system users</p>
          </div>
        </div>

        <div>
          <button
            onClick={() => {
              setError(null);
              setIsModalOpen(true);
            }}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 px-5 text-xs font-semibold text-white shadow-lg shadow-indigo-100 transition-all hover:bg-indigo-700 hover:shadow-indigo-200/60 active:scale-98"
            id="add-member-trigger-btn"
          >
            <UserPlus className="h-4 w-4" /> Add Team Member
          </button>
        </div>
      </section>

      {/* Main Members Dashboard List */}
      <div id="members-dashboard-view">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400" id="members-loading-state">
            <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
            <span className="text-xs font-semibold text-slate-700 font-sans">Retrieving Team Members...</span>
          </div>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white py-16 text-center" id="members-empty-state">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
              <Users className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-xs font-bold text-slate-900">No Team Members Found</h3>
            <p className="mt-1.5 max-w-sm text-xs text-slate-500 text-center px-4">
              Your organization list is currently empty. Click Add Team Member above to configure team credentials securely.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-2 text-2xs font-semibold text-indigo-600 hover:bg-indigo-100/55 transition-all"
            >
              <UserPlus className="h-3.5 w-3.5" /> Set Up Team
            </button>
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            id="members-grid-layout"
          >
            <AnimatePresence mode="popLayout">
              {members.map((member) => (
                <motion.div
                  layout
                  key={member.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-3xs transition-all hover:border-slate-300 hover:shadow-xs"
                >
                  <div className="space-y-4">
                    {/* User profile graphic and delete button */}
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-sans text-sm font-bold uppercase">
                        {member.name.charAt(0)}
                      </div>
                      <button
                        onClick={() => onDelete(member.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        title="Remove Member"
                      >
                        <Trash2 className="h-3.8 w-3.8" />
                      </button>
                    </div>

                    {/* Member Details */}
                    <div>
                      <h4 className="truncate text-xs font-bold text-slate-900 font-sans" title={member.name}>
                        {member.name}
                      </h4>
                      <p className="mt-1 flex items-center gap-1 text-3xs font-semibold text-slate-400 font-mono uppercase tracking-wide">
                        <Shield className="h-3 w-3 text-slate-400" />
                        {member.role || 'Member'}
                      </p>
                    </div>
                  </div>

                  {/* Joined Date stamp */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-50 pt-3 text-3xs text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {new Date(member.createdAt).toLocaleDateString()}
                    </span>
                    <span className="rounded bg-slate-50 py-0.5 px-1.5 text-4xs font-bold text-slate-450 uppercase">
                      ACTIVE
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* ADD MEMBER MODAL: Zero browser prompts */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!saving) setIsModalOpen(false);
              }}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl z-10 border border-slate-100"
            >
              <form onSubmit={handleSubmit}>
                {/* Header panel */}
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <UserPlus className="h-4 w-4 text-slate-500" />
                    Register Team Member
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

                {/* Form Elements */}
                <div className="space-y-4 p-6">
                  {error && (
                    <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-3 text-xs font-semibold text-rose-700">
                      {error}
                    </div>
                  )}

                  {/* Name field */}
                  <div className="space-y-1">
                    <label className="text-3s font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                    <input
                      type="text"
                      disabled={saving}
                      placeholder="e.g. Rachel Adams"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-bold text-slate-800 placeholder-slate-350 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50"
                      autoFocus
                    />
                  </div>

                  {/* Role field */}
                  <div className="space-y-1">
                    <label className="text-3s font-bold uppercase tracking-wider text-slate-400">Designation / Role</label>
                    <select
                      disabled={saving}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 px-3.5 text-xs font-semibold text-slate-705 outline-none transition-all focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100/50"
                    >
                      <option value="Administrator">Administrator</option>
                      <option value="Project Manager">Project Manager</option>
                      <option value="Developer">Developer</option>
                      <option value="UI/UX Designer">UI/UX Designer</option>
                      <option value="QA Specialist">QA Specialist</option>
                      <option value="Contributor">Contributor</option>
                    </select>
                  </div>
                </div>

                {/* Footer panel toolbar */}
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
                    {saving ? 'Creating...' : 'Create Member'}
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
