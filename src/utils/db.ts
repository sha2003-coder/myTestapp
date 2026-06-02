/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  collection, doc, setDoc, addDoc, deleteDoc, onSnapshot, 
  getDocFromServer, updateDoc, query, orderBy 
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { FolderItem, FileItem, NoteItem, TeamMemberItem } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

/**
 * Custom error handler as mandated by the Firebase skill requirements.
 * Catches firestore errors and throws a rich JSON message representation.
 */
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Bootstrap validation rule connection test as recommended by the security skill guidelines.
 */
export async function validateFirestoreConnection(): Promise<void> {
  const path = 'test/connection';
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firestore validation client is currently offline.");
    }
  }
}

// ==========================================
// USER PROFILE OPERATIONS
// ==========================================

export async function saveUserProfile(uid: string, data: { displayName?: string; email: string; plan?: string }): Promise<void> {
  const path = `users/${uid}`;
  try {
    await setDoc(doc(db, path), {
      displayName: data.displayName || '',
      email: data.email,
      plan: data.plan || 'Free Plan',
      createdAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==========================================
// FOLDERS SUBCONNECTION
// ==========================================

export function onFoldersSnapshot(
  uid: string, 
  callback: (folders: FolderItem[]) => void, 
  onError?: (err: any) => void
) {
  const path = `users/${uid}/folders`;
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const folders: FolderItem[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        folders.push({
          id: d.id,
          name: data.name,
          createdAt: data.createdAt
        });
      });
      callback(folders);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addFolder(uid: string, name: string): Promise<string> {
  const path = `users/${uid}/folders`;
  try {
    const docRef = await addDoc(collection(db, path), {
      name,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFolder(uid: string, folderId: string): Promise<void> {
  const path = `users/${uid}/folders/${folderId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// FILES SUBCONNECTION
// ==========================================

export function onFilesSnapshot(
  uid: string, 
  callback: (files: FileItem[]) => void, 
  onError?: (err: any) => void
) {
  const path = `users/${uid}/files`;
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const files: FileItem[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        files.push({
          id: d.id,
          name: data.name,
          folderId: data.folderId,
          size: data.size,
          createdAt: data.createdAt
        });
      });
      callback(files);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addFile(uid: string, fileData: { name: string; size: number; folderId?: string }): Promise<string> {
  const path = `users/${uid}/files`;
  try {
    const docRef = await addDoc(collection(db, path), {
      name: fileData.name,
      size: fileData.size,
      folderId: fileData.folderId || null,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFile(uid: string, fileId: string): Promise<void> {
  const path = `users/${uid}/files/${fileId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// NOTES SUBCONNECTION
// ==========================================

export function onNotesSnapshot(
  uid: string, 
  callback: (notes: NoteItem[]) => void, 
  onError?: (err: any) => void
) {
  const path = `users/${uid}/notes`;
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const notes: NoteItem[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        notes.push({
          id: d.id,
          title: data.title,
          content: data.content,
          createdAt: data.createdAt
        });
      });
      callback(notes);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addNote(uid: string, title: string, content?: string): Promise<string> {
  const path = `users/${uid}/notes`;
  try {
    const docRef = await addDoc(collection(db, path), {
      title,
      content: content || '',
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateNote(uid: string, noteId: string, updates: Partial<Omit<NoteItem, 'id'>>): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await updateDoc(doc(db, path), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNote(uid: string, noteId: string): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// TEAM MEMBERS SUBCONNECTION
// ==========================================

export function onTeamMembersSnapshot(
  uid: string, 
  callback: (members: TeamMemberItem[]) => void, 
  onError?: (err: any) => void
) {
  const path = `users/${uid}/teamMembers`;
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const members: TeamMemberItem[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        members.push({
          id: d.id,
          name: data.name,
          role: data.role,
          createdAt: data.createdAt
        });
      });
      callback(members);
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function addTeamMember(uid: string, name: string, role?: string): Promise<string> {
  const path = `users/${uid}/teamMembers`;
  try {
    const docRef = await addDoc(collection(db, path), {
      name,
      role: role || 'Member',
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteTeamMember(uid: string, memberId: string): Promise<void> {
  const path = `users/${uid}/teamMembers/${memberId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
