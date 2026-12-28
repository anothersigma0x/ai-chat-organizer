import { conversationKey, createId, nowIso } from '../ids';
import type {
  Conversation,
  ExtractedConversation,
  Folder,
  LibrarySnapshot,
  Platform,
  Tag,
} from '../types';
import {
  DB_NAME,
  DB_VERSION,
  STORE_CONVERSATIONS,
  STORE_FOLDERS,
  STORE_TAGS,
  upgradeDatabase,
} from './schema';

let databasePromise: Promise<IDBDatabase> | null = null;

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('La operación de IndexedDB ha fallado'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('La transacción de IndexedDB ha fallado'));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('La transacción de IndexedDB se abortó'));
  });
}

export function openDatabase(): Promise<IDBDatabase> {
  if (databasePromise) {
    return databasePromise;
  }

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      upgradeDatabase(request.result);
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      databasePromise = null;
      reject(request.error ?? new Error('No se pudo abrir IndexedDB'));
    };
  });

  return databasePromise;
}

export async function closeDatabase(): Promise<void> {
  if (!databasePromise) {
    return;
  }

  const database = await databasePromise;
  database.close();
  databasePromise = null;
}

export async function resetDatabaseForTests(): Promise<void> {
  await closeDatabase();
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () =>
      reject(request.error ?? new Error('No se pudo borrar IndexedDB de pruebas'));
    request.onblocked = () => resolve();
  });
}

export async function getConversation(
  platform: Platform,
  id: string,
): Promise<Conversation | undefined> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_CONVERSATIONS, 'readonly');
  const store = transaction.objectStore(STORE_CONVERSATIONS);
  const result = await requestToPromise(
    store.get(conversationKey(platform, id)) as IDBRequest<Conversation | undefined>,
  );
  await transactionDone(transaction);
  return result;
}

export async function listConversations(): Promise<Conversation[]> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_CONVERSATIONS, 'readonly');
  const store = transaction.objectStore(STORE_CONVERSATIONS);
  const conversations = await requestToPromise(
    store.getAll() as IDBRequest<Conversation[]>,
  );
  await transactionDone(transaction);

  return conversations.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export async function putConversation(conversation: Conversation): Promise<void> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_CONVERSATIONS, 'readwrite');
  transaction
    .objectStore(STORE_CONVERSATIONS)
    .put(conversation, conversationKey(conversation.platform, conversation.id));
  await transactionDone(transaction);
}

export async function saveExtractedConversation(
  extracted: ExtractedConversation,
): Promise<Conversation> {
  const existing = await getConversation(extracted.platform, extracted.id);
  const timestamp = nowIso();

  const conversation: Conversation = {
    id: extracted.id,
    platform: extracted.platform,
    title: extracted.title,
    url: extracted.url,
    messages: extracted.messages,
    folderId: existing?.folderId ?? null,
    tagIds: existing?.tagIds ?? [],
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
    savedAt: timestamp,
  };

  await putConversation(conversation);
  return conversation;
}

export async function deleteConversation(platform: Platform, id: string): Promise<void> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_CONVERSATIONS, 'readwrite');
  transaction.objectStore(STORE_CONVERSATIONS).delete(conversationKey(platform, id));
  await transactionDone(transaction);
}

export async function assignFolder(
  platform: Platform,
  id: string,
  folderId: string | null,
): Promise<Conversation> {
  const conversation = await getConversation(platform, id);
  if (!conversation) {
    throw new Error('No se encontró la conversación');
  }

  const updated: Conversation = {
    ...conversation,
    folderId,
    updatedAt: nowIso(),
  };
  await putConversation(updated);
  return updated;
}

export async function setConversationTags(
  platform: Platform,
  id: string,
  tagIds: string[],
): Promise<Conversation> {
  const conversation = await getConversation(platform, id);
  if (!conversation) {
    throw new Error('No se encontró la conversación');
  }

  const updated: Conversation = {
    ...conversation,
    tagIds: [...new Set(tagIds)],
    updatedAt: nowIso(),
  };
  await putConversation(updated);
  return updated;
}

export async function listFolders(): Promise<Folder[]> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_FOLDERS, 'readonly');
  const folders = await requestToPromise(
    transaction.objectStore(STORE_FOLDERS).getAll() as IDBRequest<Folder[]>,
  );
  await transactionDone(transaction);
  return folders.sort((left, right) => left.name.localeCompare(right.name, 'es'));
}

export async function createFolder(name: string, parentId: string | null = null): Promise<Folder> {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    throw new Error('El nombre de la carpeta no puede estar vacío');
  }

  const folder: Folder = {
    id: createId('folder'),
    name: trimmed,
    parentId,
    createdAt: nowIso(),
  };

  const database = await openDatabase();
  const transaction = database.transaction(STORE_FOLDERS, 'readwrite');
  transaction.objectStore(STORE_FOLDERS).put(folder);
  await transactionDone(transaction);
  return folder;
}

export async function putFolder(folder: Folder): Promise<void> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_FOLDERS, 'readwrite');
  transaction.objectStore(STORE_FOLDERS).put(folder);
  await transactionDone(transaction);
}

export async function listTags(): Promise<Tag[]> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_TAGS, 'readonly');
  const tags = await requestToPromise(
    transaction.objectStore(STORE_TAGS).getAll() as IDBRequest<Tag[]>,
  );
  await transactionDone(transaction);
  return tags.sort((left, right) => left.name.localeCompare(right.name, 'es'));
}

export async function createTag(name: string, color?: string): Promise<Tag> {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    throw new Error('El nombre de la etiqueta no puede estar vacío');
  }

  const tag: Tag = {
    id: createId('tag'),
    name: trimmed,
    createdAt: nowIso(),
    ...(color ? { color } : {}),
  };

  const database = await openDatabase();
  const transaction = database.transaction(STORE_TAGS, 'readwrite');
  transaction.objectStore(STORE_TAGS).put(tag);
  await transactionDone(transaction);
  return tag;
}

export async function putTag(tag: Tag): Promise<void> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_TAGS, 'readwrite');
  transaction.objectStore(STORE_TAGS).put(tag);
  await transactionDone(transaction);
}

export async function getLibrarySnapshot(): Promise<LibrarySnapshot> {
  const [conversations, folders, tags] = await Promise.all([
    listConversations(),
    listFolders(),
    listTags(),
  ]);

  return { conversations, folders, tags };
}
