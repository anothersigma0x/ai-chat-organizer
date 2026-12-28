import { Window } from 'happy-dom';
import type { Conversation, ExtractedConversation } from '../lib/types';

export function documentFromHtml(html: string, url: string): Document {
  const window = new Window({ url });
  window.document.write(html);
  return window.document as unknown as Document;
}

export function sampleConversation(
  overrides: Partial<Conversation> = {},
): Conversation {
  return {
    id: 'conv-1',
    platform: 'chatgpt',
    title: 'Plan de viaje',
    url: 'https://chatgpt.com/c/conv-1',
    messages: [
      { id: 'm1', role: 'user', content: '¿Qué ver en Kioto?' },
      { id: 'm2', role: 'assistant', content: 'Fushimi Inari y Arashiyama.' },
    ],
    folderId: null,
    tagIds: [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    savedAt: '2026-01-02T00:00:00.000Z',
    ...overrides,
  };
}

export function sampleExtracted(
  overrides: Partial<ExtractedConversation> = {},
): ExtractedConversation {
  return {
    id: 'conv-1',
    platform: 'chatgpt',
    title: 'Plan de viaje',
    url: 'https://chatgpt.com/c/conv-1',
    messages: [
      { id: 'm1', role: 'user', content: 'Hola' },
      { id: 'm2', role: 'assistant', content: '¿En qué te ayudo?' },
    ],
    ...overrides,
  };
}
