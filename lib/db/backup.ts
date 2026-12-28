import type {
  BackupPayload,
  Conversation,
  Folder,
  RestoreResult,
  Tag,
} from '../types';
import { conversationKey, nowIso } from '../ids';
import {
  getConversation,
  getLibrarySnapshot,
  listFolders,
  listTags,
  putConversation,
  putFolder,
  putTag,
} from './index';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPlatform(value: unknown): value is Conversation['platform'] {
  return value === 'chatgpt' || value === 'claude';
}

function isMessage(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    (value.role === 'user' || value.role === 'assistant' || value.role === 'system') &&
    typeof value.content === 'string'
  );
}

function isConversation(value: unknown): value is Conversation {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    isPlatform(value.platform) &&
    typeof value.title === 'string' &&
    typeof value.url === 'string' &&
    Array.isArray(value.messages) &&
    value.messages.every(isMessage) &&
    (value.folderId === null || typeof value.folderId === 'string') &&
    Array.isArray(value.tagIds) &&
    value.tagIds.every((tagId) => typeof tagId === 'string') &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.savedAt === 'string'
  );
}

function isFolder(value: unknown): value is Folder {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    (value.parentId === null || typeof value.parentId === 'string') &&
    typeof value.createdAt === 'string'
  );
}

function isTag(value: unknown): value is Tag {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.createdAt === 'string' &&
    (value.color === undefined || typeof value.color === 'string')
  );
}

export function parseBackupPayload(value: unknown): BackupPayload {
  if (!isRecord(value)) {
    throw new Error('El archivo de copia de seguridad no es un objeto JSON');
  }

  if (value.version !== 1) {
    throw new Error('Versión de copia de seguridad no soportada');
  }

  if (
    !Array.isArray(value.conversations) ||
    !Array.isArray(value.folders) ||
    !Array.isArray(value.tags)
  ) {
    throw new Error('La copia de seguridad no contiene las colecciones esperadas');
  }

  if (!value.conversations.every(isConversation)) {
    throw new Error('Hay conversaciones inválidas en la copia de seguridad');
  }

  if (!value.folders.every(isFolder) || !value.tags.every(isTag)) {
    throw new Error('Hay carpetas o etiquetas inválidas en la copia de seguridad');
  }

  return {
    version: 1,
    exportedAt: typeof value.exportedAt === 'string' ? value.exportedAt : nowIso(),
    conversations: value.conversations,
    folders: value.folders,
    tags: value.tags,
  };
}

export async function exportBackup(): Promise<BackupPayload> {
  const snapshot = await getLibrarySnapshot();
  return {
    version: 1,
    exportedAt: nowIso(),
    conversations: snapshot.conversations,
    folders: snapshot.folders,
    tags: snapshot.tags,
  };
}

export function serializeBackup(payload: BackupPayload): string {
  return `${JSON.stringify(payload, null, 2)}\n`;
}

function shouldReplaceConversation(existing: Conversation, incoming: Conversation): boolean {
  if (incoming.updatedAt > existing.updatedAt) {
    return true;
  }

  if (incoming.updatedAt < existing.updatedAt) {
    return false;
  }

  return incoming.messages.length > existing.messages.length;
}

function dedupeConversations(conversations: Conversation[]): Conversation[] {
  const byKey = new Map<string, Conversation>();

  for (const conversation of conversations) {
    const key = conversationKey(conversation.platform, conversation.id);
    const current = byKey.get(key);
    if (!current || shouldReplaceConversation(current, conversation)) {
      byKey.set(key, conversation);
    }
  }

  return [...byKey.values()];
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const byId = new Map<string, T>();
  for (const item of items) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }
  return [...byId.values()];
}

export async function importBackup(raw: unknown): Promise<RestoreResult> {
  const payload = parseBackupPayload(raw);
  const result: RestoreResult = {
    conversations: { inserted: 0, updated: 0, skipped: 0 },
    folders: { inserted: 0, skipped: 0 },
    tags: { inserted: 0, skipped: 0 },
  };

  const existingFolders = new Set((await listFolders()).map((folder) => folder.id));
  for (const folder of dedupeById(payload.folders)) {
    if (existingFolders.has(folder.id)) {
      result.folders.skipped += 1;
      continue;
    }
    await putFolder(folder);
    existingFolders.add(folder.id);
    result.folders.inserted += 1;
  }

  const existingTags = new Set((await listTags()).map((tag) => tag.id));
  for (const tag of dedupeById(payload.tags)) {
    if (existingTags.has(tag.id)) {
      result.tags.skipped += 1;
      continue;
    }
    await putTag(tag);
    existingTags.add(tag.id);
    result.tags.inserted += 1;
  }

  for (const incoming of dedupeConversations(payload.conversations)) {
    const existing = await getConversation(incoming.platform, incoming.id);
    if (!existing) {
      await putConversation(incoming);
      result.conversations.inserted += 1;
      continue;
    }

    if (shouldReplaceConversation(existing, incoming)) {
      await putConversation({
        ...incoming,
        folderId: incoming.folderId ?? existing.folderId,
        tagIds: incoming.tagIds.length > 0 ? incoming.tagIds : existing.tagIds,
      });
      result.conversations.updated += 1;
      continue;
    }

    result.conversations.skipped += 1;
  }

  return result;
}
