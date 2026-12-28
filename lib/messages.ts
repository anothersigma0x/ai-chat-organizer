import type {
  BackupPayload,
  Conversation,
  ExtractedConversation,
  Folder,
  LibrarySnapshot,
  RestoreResult,
  Tag,
} from './types';

export type ExtensionMessage =
  | { type: 'EXTRACT_CONVERSATION' }
  | { type: 'SAVE_CURRENT_CHAT' }
  | { type: 'GET_LIBRARY' }
  | { type: 'SEARCH_CONVERSATIONS'; query: string }
  | { type: 'GET_CONVERSATION'; platform: Conversation['platform']; id: string }
  | { type: 'DELETE_CONVERSATION'; platform: Conversation['platform']; id: string }
  | { type: 'CREATE_FOLDER'; name: string; parentId?: string | null }
  | { type: 'CREATE_TAG'; name: string; color?: string }
  | { type: 'ASSIGN_FOLDER'; platform: Conversation['platform']; id: string; folderId: string | null }
  | { type: 'SET_TAGS'; platform: Conversation['platform']; id: string; tagIds: string[] }
  | { type: 'EXPORT_BACKUP' }
  | { type: 'IMPORT_BACKUP'; payload: unknown };

export type ExtensionResponse =
  | { ok: true; data?: unknown }
  | { ok: false; error: string };

export interface ExtractConversationResponse {
  conversation: ExtractedConversation | null;
}

export interface SaveCurrentChatResponse {
  conversation: Conversation;
}

export interface LibraryResponse {
  library: LibrarySnapshot;
}

export interface SearchResponse {
  conversations: Conversation[];
}

export interface BackupResponse {
  backup: BackupPayload;
}

export interface RestoreResponse {
  result: RestoreResult;
}

export interface FolderResponse {
  folder: Folder;
}

export interface TagResponse {
  tag: Tag;
}

export function isExtensionMessage(value: unknown): value is ExtensionMessage {
  if (typeof value !== 'object' || value === null || !('type' in value)) {
    return false;
  }

  return typeof (value as { type: unknown }).type === 'string';
}
