import type { ExtractedConversation, Message, MessageRole } from '../types';
import {
  type ConversationAdapter,
  textContentOf,
  uniqueMessages,
} from './types';

const CHATGPT_HOSTS = new Set(['chatgpt.com', 'www.chatgpt.com']);

/**
 * Extractor inicial de ChatGPT.
 *
 * Luis: los selectores del DOM cambian con frecuencia. Amplía `MESSAGE_SELECTORS`
 * y `extractTitle` en T-04 sin tocar el contrato `ConversationAdapter`.
 */
const MESSAGE_SELECTORS = [
  '[data-message-author-role]',
  '[data-testid^="conversation-turn"]',
] as const;

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function roleFromValue(value: string | null): MessageRole | null {
  if (value === 'user' || value === 'assistant' || value === 'system') {
    return value;
  }
  return null;
}

function extractTitle(document: Document): string {
  const heading = textContentOf(document.querySelector('main h1, [data-testid="conversation-title"]'));
  if (heading.length > 0) {
    return heading;
  }

  const rawTitle = document.title.replace(/\s*[|\-–]\s*ChatGPT.*$/i, '').trim();
  if (rawTitle.length > 0 && !/^chatgpt$/i.test(rawTitle)) {
    return rawTitle;
  }

  return 'Conversación de ChatGPT';
}

function extractMessages(document: Document): Message[] {
  const nodes = MESSAGE_SELECTORS.flatMap((selector) =>
    Array.from(document.querySelectorAll(selector)),
  );

  const messages: Message[] = [];

  for (const [index, node] of nodes.entries()) {
    const roleNode =
      node.hasAttribute('data-message-author-role')
        ? node
        : node.querySelector('[data-message-author-role]');
    const role = roleFromValue(roleNode?.getAttribute('data-message-author-role') ?? null);
    const content = textContentOf(roleNode ?? node);

    if (!role || content.length === 0) {
      continue;
    }

    messages.push({
      id: `chatgpt-msg-${index + 1}`,
      role,
      content,
    });
  }

  return uniqueMessages(messages);
}

export const chatgptAdapter: ConversationAdapter = {
  platform: 'chatgpt',

  matches(url: string): boolean {
    const parsed = parseUrl(url);
    return parsed !== null && CHATGPT_HOSTS.has(parsed.hostname);
  },

  extractConversationId(url: string): string | null {
    const parsed = parseUrl(url);
    if (!parsed || !this.matches(url)) {
      return null;
    }

    const match = parsed.pathname.match(/\/c\/([a-zA-Z0-9-]+)/);
    return match?.[1] ?? null;
  },

  extractFromDocument(document: Document, url: string): ExtractedConversation | null {
    if (!this.matches(url)) {
      return null;
    }

    const id = this.extractConversationId(url);
    if (!id) {
      return null;
    }

    return {
      id,
      platform: 'chatgpt',
      title: extractTitle(document),
      url,
      messages: extractMessages(document),
    };
  },
};
