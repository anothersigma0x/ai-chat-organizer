export type Platform = 'chatgpt' | 'claude';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt?: string;
}

export interface Conversation {
  id: string;
  platform: Platform;
  title: string;
  url: string;
  messages: Message[];
  folderId: string | null;
  tagIds: string[];
  createdAt: string;
  updatedAt: string;
  savedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
  createdAt: string;
}

export interface ExtractedConversation {
  id: string;
  platform: Platform;
  title: string;
  url: string;
  messages: Message[];
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  conversations: Conversation[];
  folders: Folder[];
  tags: Tag[];
}

export interface RestoreResult {
  conversations: { inserted: number; updated: number; skipped: number };
  folders: { inserted: number; skipped: number };
  tags: { inserted: number; skipped: number };
}

export interface LibrarySnapshot {
  conversations: Conversation[];
  folders: Folder[];
  tags: Tag[];
}
