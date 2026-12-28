import type { ExtractedConversation, Message, MessageRole } from '../types';
import {
  type ConversationAdapter,
  textContentOf,
  uniqueMessages,
} from './types';

const CLAUDE_HOSTS = new Set(['claude.ai', 'www.claude.ai']);

/**
 * Extractor inicial de Claude.
 *
 * Luis: Claude ofusca clases CSS. Prioriza `data-testid` y atributos estables,
 * y amplía los fallbacks en T-05 sin cambiar `ConversationAdapter`.
 */
const USER_SELECTORS = [
  '[data-testid="user-message"]',
  '[data-testid="user-turn"]',
] as const;

const ASSISTANT_SELECTORS = [
  '[data-testid="assistant-message"]',
  '.font-claude-message',
  '[data-is-streaming]',
] as const;

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function extractTitle(document: Document): string {
  const heading = textContentOf(
    document.querySelector('[data-testid="chat-title"], main h1, header h1'),
  );
  if (heading.length > 0) {
    return heading;
  }

  const rawTitle = document.title.replace(/\s*[|\-–]\s*Claude.*$/i, '').trim();
  if (rawTitle.length > 0 && !/^claude$/i.test(rawTitle)) {
    return rawTitle;
  }

  return 'Conversación de Claude';
}

function collectBySelectors(document: Document, selectors: readonly string[]): Element[] {
  const seen = new Set<Element>();
  const nodes: Element[] = [];

  for (const selector of selectors) {
    for (const node of Array.from(document.querySelectorAll(selector))) {
      if (seen.has(node)) {
        continue;
      }
      seen.add(node);
      nodes.push(node);
    }
  }

  return nodes;
}

function toMessage(node: Element, role: MessageRole, index: number): Message | null {
  const content = textContentOf(node);
  if (content.length === 0) {
    return null;
  }

  return {
    id: `claude-msg-${index + 1}`,
    role,
    content,
  };
}

function extractMessages(document: Document): Message[] {
  const userNodes = collectBySelectors(document, USER_SELECTORS);
  const assistantNodes = collectBySelectors(document, ASSISTANT_SELECTORS);

  const ranked = [
    ...userNodes.map((node) => ({ node, role: 'user' as const })),
    ...assistantNodes.map((node) => ({ node, role: 'assistant' as const })),
  ].sort((left, right) => {
    const position = left.node.compareDocumentPosition(right.node);
    // 4 = DOCUMENT_POSITION_FOLLOWING, 2 = DOCUMENT_POSITION_PRECEDING
    if (position & 4) {
      return -1;
    }
    if (position & 2) {
      return 1;
    }
    return 0;
  });

  const messages: Message[] = [];
  for (const [index, item] of ranked.entries()) {
    const message = toMessage(item.node, item.role, index);
    if (message) {
      messages.push(message);
    }
  }

  return uniqueMessages(messages);
}

export const claudeAdapter: ConversationAdapter = {
  platform: 'claude',

  matches(url: string): boolean {
    const parsed = parseUrl(url);
    return parsed !== null && CLAUDE_HOSTS.has(parsed.hostname);
  },

  extractConversationId(url: string): string | null {
    const parsed = parseUrl(url);
    if (!parsed || !this.matches(url)) {
      return null;
    }

    const match = parsed.pathname.match(/\/chat\/([a-zA-Z0-9-]+)/);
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
      platform: 'claude',
      title: extractTitle(document),
      url,
      messages: extractMessages(document),
    };
  },
};
