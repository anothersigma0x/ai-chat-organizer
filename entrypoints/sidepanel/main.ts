import {
  exportConversationJson,
  exportConversationMarkdown,
  exportConversationPrintHtml,
  jsonFilename,
  markdownFilename,
} from '../../lib/exporters';
import { serializeBackup } from '../../lib/db/backup';
import { downloadTextFile, openPrintView } from '../../lib/download';
import type { ExtensionMessage, ExtensionResponse } from '../../lib/messages';
import type {
  BackupPayload,
  Conversation,
  Folder,
  LibrarySnapshot,
  RestoreResult,
  Tag,
} from '../../lib/types';

const searchInput = document.querySelector<HTMLInputElement>('#search-input')!;
const saveChatButton = document.querySelector<HTMLButtonElement>('#save-chat')!;
const exportBackupButton = document.querySelector<HTMLButtonElement>('#export-backup')!;
const restoreInput = document.querySelector<HTMLInputElement>('#restore-backup')!;
const addFolderButton = document.querySelector<HTMLButtonElement>('#add-folder')!;
const addTagButton = document.querySelector<HTMLButtonElement>('#add-tag')!;
const folderList = document.querySelector<HTMLUListElement>('#folder-list')!;
const tagList = document.querySelector<HTMLUListElement>('#tag-list')!;
const conversationList = document.querySelector<HTMLUListElement>('#conversation-list')!;
const conversationCount = document.querySelector<HTMLSpanElement>('#conversation-count')!;
const detail = document.querySelector<HTMLElement>('#detail')!;
const detailTitle = document.querySelector<HTMLHeadingElement>('#detail-title')!;
const detailMeta = document.querySelector<HTMLParagraphElement>('#detail-meta')!;
const detailFolder = document.querySelector<HTMLSelectElement>('#detail-folder')!;
const detailTags = document.querySelector<HTMLDivElement>('#detail-tags')!;
const detailMessages = document.querySelector<HTMLOListElement>('#detail-messages')!;
const closeDetailButton = document.querySelector<HTMLButtonElement>('#close-detail')!;
const exportMarkdownButton = document.querySelector<HTMLButtonElement>('#export-markdown')!;
const exportJsonButton = document.querySelector<HTMLButtonElement>('#export-json')!;
const exportPrintButton = document.querySelector<HTMLButtonElement>('#export-print')!;
const deleteConversationButton = document.querySelector<HTMLButtonElement>('#delete-conversation')!;
const statusEl = document.querySelector<HTMLParagraphElement>('#status')!;

let library: LibrarySnapshot = { conversations: [], folders: [], tags: [] };
let selectedFolderId: string | 'all' | 'none' = 'all';
let selectedTagId: string | 'all' = 'all';
let selectedConversation: Conversation | null = null;

function setStatus(message: string, isError = false): void {
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#8d2f2f' : '';
}

async function sendMessage<T>(message: ExtensionMessage): Promise<T> {
  const response = (await browser.runtime.sendMessage(message)) as ExtensionResponse;
  if (!response?.ok) {
    throw new Error(response?.error ?? 'La extensión no respondió');
  }
  return response.data as T;
}

function visibleConversations(): Conversation[] {
  const query = searchInput.value;
  return library.conversations.filter((conversation) => {
    const matchesFolder =
      selectedFolderId === 'all' ||
      (selectedFolderId === 'none' && conversation.folderId === null) ||
      conversation.folderId === selectedFolderId;
    const matchesTag =
      selectedTagId === 'all' || conversation.tagIds.includes(selectedTagId);
    const haystack = [
      conversation.title,
      conversation.platform,
      ...conversation.messages.map((item) => item.content),
    ]
      .join('\n')
      .toLocaleLowerCase();
    const matchesQuery = query.trim().length === 0 || haystack.includes(query.trim().toLocaleLowerCase());
    return matchesFolder && matchesTag && matchesQuery;
  });
}

function renderFolders(): void {
  const items: Array<{ id: string | 'all' | 'none'; name: string }> = [
    { id: 'all', name: 'Todas' },
    { id: 'none', name: 'Sin carpeta' },
    ...library.folders.map((folder) => ({ id: folder.id, name: folder.name })),
  ];

  folderList.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `chip${selectedFolderId === item.id ? ' active' : ''}`;
      button.textContent = item.name;
      button.addEventListener('click', () => {
        selectedFolderId = item.id;
        render();
      });
      li.append(button);
      return li;
    }),
  );
}

function renderTags(): void {
  const items: Array<{ id: string | 'all'; name: string }> = [
    { id: 'all', name: 'Todas' },
    ...library.tags.map((tag) => ({ id: tag.id, name: tag.name })),
  ];

  tagList.replaceChildren(
    ...items.map((item) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `chip${selectedTagId === item.id ? ' active' : ''}`;
      button.textContent = item.name;
      button.addEventListener('click', () => {
        selectedTagId = item.id;
        render();
      });
      li.append(button);
      return li;
    }),
  );
}

function renderConversations(): void {
  const conversations = visibleConversations();
  conversationCount.textContent = String(conversations.length);

  if (conversations.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No hay conversaciones guardadas todavía.';
    conversationList.replaceChildren(empty);
    return;
  }

  conversationList.replaceChildren(
    ...conversations.map((conversation) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'conversation-item';
      button.innerHTML = `<strong></strong><span></span>`;
      button.querySelector('strong')!.textContent = conversation.title;
      button.querySelector('span')!.textContent =
        `${conversation.platform} · ${conversation.messages.length} mensajes`;
      button.addEventListener('click', () => {
        selectedConversation = conversation;
        renderDetail();
      });
      li.append(button);
      return li;
    }),
  );
}

function folderName(folderId: string | null): string {
  if (!folderId) {
    return 'Sin carpeta';
  }
  return library.folders.find((folder) => folder.id === folderId)?.name ?? 'Carpeta desconocida';
}

function renderDetail(): void {
  if (!selectedConversation) {
    detail.classList.add('hidden');
    return;
  }

  const conversation = selectedConversation;
  detail.classList.remove('hidden');
  detailTitle.textContent = conversation.title;
  detailMeta.textContent = `${conversation.platform} · ${folderName(conversation.folderId)} · ${conversation.url}`;

  detailFolder.replaceChildren(
    new Option('Sin carpeta', ''),
    ...library.folders.map((folder) => new Option(folder.name, folder.id)),
  );
  detailFolder.value = conversation.folderId ?? '';

  detailTags.replaceChildren(
    ...library.tags.map((tag) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `tag-toggle${conversation.tagIds.includes(tag.id) ? ' active' : ''}`;
      button.textContent = tag.name;
      button.addEventListener('click', () => {
        void toggleTag(tag);
      });
      return button;
    }),
  );

  detailMessages.replaceChildren(
    ...conversation.messages.map((message) => {
      const item = document.createElement('li');
      const role = document.createElement('span');
      role.className = 'role';
      role.textContent = message.role;
      const content = document.createElement('p');
      content.textContent = message.content;
      item.append(role, content);
      return item;
    }),
  );
}

function render(): void {
  renderFolders();
  renderTags();
  renderConversations();
  renderDetail();
}

async function refreshLibrary(): Promise<void> {
  library = await sendMessage<LibrarySnapshot>({ type: 'GET_LIBRARY' });
  if (selectedConversation) {
    selectedConversation =
      library.conversations.find(
        (conversation) =>
          conversation.id === selectedConversation?.id &&
          conversation.platform === selectedConversation.platform,
      ) ?? null;
  }
  render();
}

async function toggleTag(tag: Tag): Promise<void> {
  if (!selectedConversation) {
    return;
  }

  const tagIds = selectedConversation.tagIds.includes(tag.id)
    ? selectedConversation.tagIds.filter((id) => id !== tag.id)
    : [...selectedConversation.tagIds, tag.id];

  selectedConversation = await sendMessage<Conversation>({
    type: 'SET_TAGS',
    platform: selectedConversation.platform,
    id: selectedConversation.id,
    tagIds,
  });
  await refreshLibrary();
}

function currentFolder(): Folder | null {
  if (!selectedConversation?.folderId) {
    return null;
  }
  return library.folders.find((folder) => folder.id === selectedConversation?.folderId) ?? null;
}

saveChatButton.addEventListener('click', () => {
  void (async () => {
    try {
      setStatus('Guardando conversación actual…');
      const conversation = await sendMessage<Conversation>({ type: 'SAVE_CURRENT_CHAT' });
      selectedConversation = conversation;
      await refreshLibrary();
      setStatus(`Guardada: ${conversation.title}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No se pudo guardar el chat', true);
    }
  })();
});

exportBackupButton.addEventListener('click', () => {
  void (async () => {
    try {
      const backup = await sendMessage<BackupPayload>({ type: 'EXPORT_BACKUP' });
      downloadTextFile(
        `ai-chat-organizer-backup-${backup.exportedAt.slice(0, 10)}.json`,
        serializeBackup(backup),
        'application/json',
      );
      setStatus('Copia de seguridad descargada');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No se pudo exportar el backup', true);
    }
  })();
});

restoreInput.addEventListener('change', () => {
  void (async () => {
    const file = restoreInput.files?.[0];
    restoreInput.value = '';
    if (!file) {
      return;
    }

    try {
      const payload = JSON.parse(await file.text()) as unknown;
      const result = await sendMessage<RestoreResult>({ type: 'IMPORT_BACKUP', payload });
      await refreshLibrary();
      setStatus(
        `Restaurado: ${result.conversations.inserted} nuevas, ${result.conversations.updated} actualizadas, ${result.conversations.skipped} omitidas`,
      );
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No se pudo restaurar el backup', true);
    }
  })();
});

addFolderButton.addEventListener('click', () => {
  void (async () => {
    const name = window.prompt('Nombre de la carpeta');
    if (!name) {
      return;
    }
    try {
      await sendMessage({ type: 'CREATE_FOLDER', name });
      await refreshLibrary();
      setStatus(`Carpeta creada: ${name}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No se pudo crear la carpeta', true);
    }
  })();
});

addTagButton.addEventListener('click', () => {
  void (async () => {
    const name = window.prompt('Nombre de la etiqueta');
    if (!name) {
      return;
    }
    try {
      await sendMessage({ type: 'CREATE_TAG', name });
      await refreshLibrary();
      setStatus(`Etiqueta creada: ${name}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'No se pudo crear la etiqueta', true);
    }
  })();
});

searchInput.addEventListener('input', () => {
  renderConversations();
});

closeDetailButton.addEventListener('click', () => {
  selectedConversation = null;
  renderDetail();
});

detailFolder.addEventListener('change', () => {
  void (async () => {
    if (!selectedConversation) {
      return;
    }
    selectedConversation = await sendMessage<Conversation>({
      type: 'ASSIGN_FOLDER',
      platform: selectedConversation.platform,
      id: selectedConversation.id,
      folderId: detailFolder.value.length > 0 ? detailFolder.value : null,
    });
    await refreshLibrary();
  })();
});

exportMarkdownButton.addEventListener('click', () => {
  if (!selectedConversation) {
    return;
  }
  downloadTextFile(
    markdownFilename(selectedConversation),
    exportConversationMarkdown(selectedConversation, {
      folder: currentFolder(),
      tags: library.tags,
    }),
    'text/markdown',
  );
});

exportJsonButton.addEventListener('click', () => {
  if (!selectedConversation) {
    return;
  }
  downloadTextFile(
    jsonFilename(selectedConversation),
    exportConversationJson(selectedConversation),
    'application/json',
  );
});

exportPrintButton.addEventListener('click', () => {
  if (!selectedConversation) {
    return;
  }
  openPrintView(exportConversationPrintHtml(selectedConversation));
});

deleteConversationButton.addEventListener('click', () => {
  void (async () => {
    if (!selectedConversation) {
      return;
    }
    await sendMessage({
      type: 'DELETE_CONVERSATION',
      platform: selectedConversation.platform,
      id: selectedConversation.id,
    });
    selectedConversation = null;
    await refreshLibrary();
    setStatus('Conversación eliminada');
  })();
});

void refreshLibrary().catch((error: unknown) => {
  setStatus(error instanceof Error ? error.message : 'No se pudo cargar la biblioteca', true);
});
