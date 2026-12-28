import type { ExtractedConversation, Platform } from '../types';

export interface ConversationAdapter {
  platform: Platform;
  matches(url: string): boolean;
  extractConversationId(url: string): string | null;
  extractFromDocument(document: Document, url: string): ExtractedConversation | null;
}

export function textContentOf(element: Element | null | undefined): string {
  return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

export function uniqueMessages<T extends { role: string; content: string }>(messages: T[]): T[] {
  const result: T[] = [];

  for (const message of messages) {
    const previous = result[result.length - 1];
    if (previous && previous.role === message.role && previous.content === message.content) {
      continue;
    }
    if (message.content.length === 0) {
      continue;
    }
    result.push(message);
  }

  return result;
}
