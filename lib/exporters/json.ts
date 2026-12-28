import type { BackupPayload, Conversation } from '../types';

export function exportConversationJson(conversation: Conversation): string {
  return `${JSON.stringify(conversation, null, 2)}\n`;
}

export function exportLibraryJson(payload: BackupPayload): string {
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function jsonFilename(conversation: Conversation): string {
  return `${conversation.platform}-${conversation.id}.json`;
}
