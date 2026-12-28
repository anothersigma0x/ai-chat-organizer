export const DB_NAME = 'ai-chat-organizer';
export const DB_VERSION = 1;

export const STORE_CONVERSATIONS = 'conversations';
export const STORE_FOLDERS = 'folders';
export const STORE_TAGS = 'tags';

export function upgradeDatabase(database: IDBDatabase): void {
  if (!database.objectStoreNames.contains(STORE_CONVERSATIONS)) {
    const conversations = database.createObjectStore(STORE_CONVERSATIONS);
    conversations.createIndex('platform', 'platform', { unique: false });
    conversations.createIndex('folderId', 'folderId', { unique: false });
    conversations.createIndex('updatedAt', 'updatedAt', { unique: false });
  }

  if (!database.objectStoreNames.contains(STORE_FOLDERS)) {
    database.createObjectStore(STORE_FOLDERS, { keyPath: 'id' });
  }

  if (!database.objectStoreNames.contains(STORE_TAGS)) {
    database.createObjectStore(STORE_TAGS, { keyPath: 'id' });
  }
}
