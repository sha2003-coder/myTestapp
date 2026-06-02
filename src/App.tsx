/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './firebase';

// Types & Data services
import { FileItem, FolderItem, NoteItem, TeamMemberItem, ActivePage } from './types';
import { 
  saveUserProfile, validateFirestoreConnection,
  onFoldersSnapshot, addFolder, deleteFolder,
  onFilesSnapshot, addFile, deleteFile,
  onNotesSnapshot, addNote, updateNote, deleteNote,
  onTeamMembersSnapshot, addTeamMember, deleteTeamMember
} from './utils/db';

// Core UI components
import Navbar from './components/Navbar';
import FilesPage from './components/FilesPage';
import NotesPage from './components/NotesPage';
import TeamMembersPage from './components/TeamMembersPage';
import AuthPage from './components/AuthPage';

export default function App() {
  // Global router state
  const [activePage, setActivePage] = useState<ActivePage>('files');
  
  // Firestore models local states
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [members, setMembers] = useState<TeamMemberItem[]>([]);

  // Loading and Error controls
  const [dbLoading, setDbLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Auth states
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState<string | null>(null);

  // Authenticate user session
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        if (!currentUser.emailVerified) {
          const email = currentUser.email;
          setPendingVerifyEmail(email);
          await signOut(auth);
          setUser(null);
        } else {
          setUser(currentUser);
          setPendingVerifyEmail(null);
        }
      } else {
        setUser(null);
        // Clear all states
        setFolders([]);
        setFiles([]);
        setNotes([]);
        setMembers([]);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync with Firestore upon successful login
  useEffect(() => {
    if (!user) return;

    setDbLoading(true);
    setDbError(null);

    // Bootstrap validation check
    validateFirestoreConnection();

    // 1. Subscribe to Folders
    const unsubFolders = onFoldersSnapshot(
      user.uid,
      (data) => setFolders(data),
      (err) => {
        console.error('Folders sync failure:', err);
        setDbError('Could not sync folders with service nodes.');
      }
    );

    // 2. Subscribe to Files
    const unsubFiles = onFilesSnapshot(
      user.uid,
      (data) => setFiles(data),
      (err) => {
        console.error('Files sync failure:', err);
        setDbError('Could not sync file records with cloud repository.');
      }
    );

    // 3. Subscribe to Notes
    const unsubNotes = onNotesSnapshot(
      user.uid,
      (data) => setNotes(data),
      (err) => {
        console.error('Notes sync failure:', err);
        setDbError('Could not sync stickynotes workspace.');
      }
    );

    // 4. Subscribe to Team Members
    const unsubMembers = onTeamMembersSnapshot(
      user.uid,
      (data) => {
        setMembers(data);
        setDbLoading(false);
      },
      (err) => {
        console.error('Team members sync failure:', err);
        setDbError('Could not sync team members checklist.');
        setDbLoading(false);
      }
    );

    // Save and register user profile data in the "users/{uid}" root
    saveUserProfile(user.uid, {
      displayName: user.displayName || '',
      email: user.email || '',
      plan: 'Growth Pro'
    }).catch((err) => {
      console.warn('Fail registration metadata user profile:', err);
    });

    return () => {
      unsubFolders();
      unsubFiles();
      unsubNotes();
      unsubMembers();
    };
  }, [user]);

  // Calculate Metrics parameters
  const totalStorageSize = files.reduce((acc, f) => acc + f.size, 0);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/50" id="auth-loading-state">
        <div className="flex flex-col items-center justify-center text-slate-400">
          <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-xs font-semibold text-slate-605 font-sans">Verifying security credentials...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage 
        initialVerificationEmail={pendingVerifyEmail} 
        onClearVerification={() => setPendingVerifyEmail(null)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased font-sans selection:bg-indigo-600 selection:text-white pb-14" id="applet-viewport">
      
      {/* Top Brand Navbar bar */}
      <Navbar
        activePage={activePage}
        onPageChange={setActivePage}
        totalStorageSize={totalStorageSize}
        totalFilesCount={files.length}
        totalNotesCount={notes.length}
        totalMembersCount={members.length}
        userEmail={user.email}
        onLogout={() => signOut(auth)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Dynamic Errors Alert header overlay */}
        {dbError && (
          <div className="mb-6 rounded-2xl border border-rose-100 bg-rose-50/60 p-4 text-xs font-semibold text-rose-700 shadow-3xs" id="db-error-alert">
            {dbError}
          </div>
        )}

        <div id="content-container">
          <AnimatePresence mode="wait">
            
            {/* My Files View */}
            {activePage === 'files' && (
              <motion.div
                key="files-page"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <FilesPage
                  files={files}
                  folders={folders}
                  onCreateFolder={async (name) => {
                    await addFolder(user.uid, name);
                  }}
                  onCreateFile={async (name, size, folderId) => {
                    await addFile(user.uid, { name, size, folderId });
                  }}
                  onDeleteFile={async (id) => {
                    await deleteFile(user.uid, id);
                  }}
                  onDeleteFolder={async (id) => {
                    await deleteFolder(user.uid, id);
                  }}
                  loading={dbLoading}
                />
              </motion.div>
            )}

            {/* My Notes View */}
            {activePage === 'notes' && (
              <motion.div
                key="notes-page"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <NotesPage
                  notes={notes}
                  onAdd={async (title, content) => {
                    await addNote(user.uid, title, content);
                  }}
                  onDelete={async (id) => {
                    await deleteNote(user.uid, id);
                  }}
                  onUpdate={async (id, title, content) => {
                    await updateNote(user.uid, id, { title, content });
                  }}
                  loading={dbLoading}
                />
              </motion.div>
            )}

            {/* Team Members View */}
            {activePage === 'members' && (
              <motion.div
                key="members-page"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                <TeamMembersPage
                  members={members}
                  onAdd={async (name, role) => {
                    await addTeamMember(user.uid, name, role);
                  }}
                  onDelete={async (id) => {
                    await deleteTeamMember(user.uid, id);
                  }}
                  loading={dbLoading}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </main>

      {/* Synchronized status bar footer */}
      <footer className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-100 py-2.5 px-4 z-40 hidden sm:block shadow-sm">
        <div className="mx-auto max-w-7xl flex items-center justify-between text-4xs font-mono font-bold tracking-wider text-slate-400 uppercase">
          <div className="flex items-center gap-1.5 ms-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>Vault Sync status: CLOUD SYSTEM ALIGNED (ZERO-TRUST COMPLIANT)</span>
          </div>
          <div>
            <span>SYSTEM ENVELOPE: FIRESTORE &bull; SECURE MULTI-TENANT ACCESS &bull; 2026</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
