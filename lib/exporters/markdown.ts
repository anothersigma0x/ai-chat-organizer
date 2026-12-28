import type { Conversation, Folder, Tag } from '../types';

export interface MarkdownExportContext {
  folder?: Folder | null;
  tags?: Tag[];
}

function yamlScalar(value: string): string {
  if (value.length === 0) {
    return '""';
  }

  if (/[:#{}[\],&*?|<>=!%@`]/.test(value) || /[\n\r]/.test(value) || /^\s|\s$/.test(value)) {
    return JSON.stringify(value);
  }

  return value;
}

function yamlList(values: string[]): string {
  if (values.length === 0) {
    return '[]';
  }

  return `\n${values.map((value) => `  - ${yamlScalar(value)}`).join('\n')}`;
}

function roleHeading(role: Conversation['messages'][number]['role']): string {
  switch (role) {
    case 'user':
      return 'Usuario';
    case 'assistant':
      return 'Asistente';
    case 'system':
      return 'Sistema';
  }
}

export function exportConversationMarkdown(
  conversation: Conversation,
  context: MarkdownExportContext = {},
): string {
  const tagNames = (context.tags ?? [])
    .filter((tag) => conversation.tagIds.includes(tag.id))
    .map((tag) => tag.name);

  const frontmatter = [
    '---',
    `title: ${yamlScalar(conversation.title)}`,
    `platform: ${conversation.platform}`,
    `source: ${yamlScalar(conversation.url)}`,
    `created: ${conversation.createdAt}`,
    `updated: ${conversation.updatedAt}`,
    `saved: ${conversation.savedAt}`,
    `folder: ${context.folder ? yamlScalar(context.folder.name) : '""'}`,
    `tags: ${yamlList(tagNames)}`,
    `conversation_id: ${yamlScalar(conversation.id)}`,
    '---',
  ].join('\n');

  const body = conversation.messages
    .map((message) => `## ${roleHeading(message.role)}\n\n${message.content.trim()}`)
    .join('\n\n');

  return `${frontmatter}\n\n# ${conversation.title}\n\n${body}\n`;
}

export function markdownFilename(conversation: Conversation): string {
  const slug = conversation.title
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase()
    .slice(0, 80);

  return `${conversation.platform}-${slug || conversation.id}.md`;
}
