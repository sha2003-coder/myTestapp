/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FolderItem {
  id: string;
  name: string;
  createdAt: string;
}

export interface FileItem {
  id: string;
  name: string;
  folderId?: string; // Optional folder association
  size: number;
  createdAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content?: string;
  createdAt: string;
}

export interface TeamMemberItem {
  id: string;
  name: string;
  role?: string;
  createdAt: string;
}

export type ActivePage = 'files' | 'notes' | 'members';
