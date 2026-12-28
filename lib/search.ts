import type { Conversation, Folder, Tag } from './types';

export interface SearchContext {
  folders: Folder[];
  tags: Tag[];
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase();
}

export function conversationMatchesQuery(
  conversation: Conversation,
  query: string,
  context: SearchContext,
): boolean {
  const needle = normalize(query);
  if (needle.length === 0) {
    return true;
  }

  const folderName =
    conversation.folderId === null
      ? ''
      : (context.folders.find((folder) => folder.id === conversation.folderId)?.name ?? '');

  const tagNames = conversation.tagIds
    .map((tagId) => context.tags.find((tag) => tag.id === tagId)?.name ?? '')
    .join(' ');

  const haystack = [
    conversation.title,
    conversation.platform,
    conversation.url,
    folderName,
    tagNames,
    ...conversation.messages.map((message) => message.content),
  ]
    .join('\n')
    .toLocaleLowerCase();

  return haystack.includes(needle);
}

export function searchConversations(
  conversations: Conversation[],
  query: string,
  context: SearchContext,
): Conversation[] {
  return conversations.filter((conversation) =>
    conversationMatchesQuery(conversation, query, context),
  );
}
