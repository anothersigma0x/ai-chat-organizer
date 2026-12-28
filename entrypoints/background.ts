import { resolveAdapter } from '../lib/adapters';
import {
  exportBackup,
  importBackup,
} from '../lib/db/backup';
import {
  assignFolder,
  createFolder,
  createTag,
  deleteConversation,
  getConversation,
  getLibrarySnapshot,
  listConversations,
  listFolders,
  listTags,
  saveExtractedConversation,
  setConversationTags,
} from '../lib/db';
import { isExtensionMessage, type ExtensionMessage } from '../lib/messages';
import { searchConversations } from '../lib/search';
import type { ExtractedConversation } from '../lib/types';

async function getActiveTab(): Promise<Browser.tabs.Tab> {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];
  if (!tab?.id) {
    throw new Error('No hay una pestaña activa');
  }
  return tab;
}

async function extractFromActiveTab(): Promise<ExtractedConversation> {
  const tab = await getActiveTab();
  const url = tab.url ?? '';
  const adapter = resolveAdapter(url);

  if (!adapter) {
    throw new Error('Abre una conversación de ChatGPT o Claude para guardarla');
  }

  const response = (await browser.tabs.sendMessage(tab.id!, {
    type: 'EXTRACT_CONVERSATION',
  })) as ExtractedConversation | null;

  if (!response) {
    throw new Error('No se pudo extraer la conversación de la pestaña actual');
  }

  if (response.messages.length === 0) {
    throw new Error('No se encontraron mensajes en la conversación actual');
  }

  return response;
}

async function handleMessage(message: ExtensionMessage): Promise<unknown> {
  switch (message.type) {
    case 'EXTRACT_CONVERSATION':
      return extractFromActiveTab();

    case 'SAVE_CURRENT_CHAT': {
      const extracted = await extractFromActiveTab();
      return saveExtractedConversation(extracted);
    }

    case 'GET_LIBRARY':
      return getLibrarySnapshot();

    case 'SEARCH_CONVERSATIONS': {
      const [conversations, folders, tags] = await Promise.all([
        listConversations(),
        listFolders(),
        listTags(),
      ]);
      return searchConversations(conversations, message.query, { folders, tags });
    }

    case 'GET_CONVERSATION': {
      const conversation = await getConversation(message.platform, message.id);
      if (!conversation) {
        throw new Error('No se encontró la conversación');
      }
      return conversation;
    }

    case 'DELETE_CONVERSATION':
      await deleteConversation(message.platform, message.id);
      return true;

    case 'CREATE_FOLDER':
      return createFolder(message.name, message.parentId ?? null);

    case 'CREATE_TAG':
      return createTag(message.name, message.color);

    case 'ASSIGN_FOLDER':
      return assignFolder(message.platform, message.id, message.folderId);

    case 'SET_TAGS':
      return setConversationTags(message.platform, message.id, message.tagIds);

    case 'EXPORT_BACKUP':
      return exportBackup();

    case 'IMPORT_BACKUP':
      return importBackup(message.payload);

    default: {
      const exhaustive: never = message;
      throw new Error(`Mensaje no soportado: ${JSON.stringify(exhaustive)}`);
    }
  }
}

export default defineBackground(() => {
  browser.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error: unknown) => {
      console.error('No se pudo configurar el panel lateral', error);
    });

  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!isExtensionMessage(message)) {
      return undefined;
    }

    handleMessage(message)
      .then((data) => sendResponse({ ok: true, data }))
      .catch((error: unknown) => {
        const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
        sendResponse({ ok: false, error: errorMessage });
      });

    return true;
  });
});
