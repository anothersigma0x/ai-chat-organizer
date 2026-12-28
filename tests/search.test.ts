import { describe, expect, it } from 'vitest';
import { searchConversations } from '../lib/search';
import { sampleConversation } from './helpers';

describe('searchConversations', () => {
  const conversations = [
    sampleConversation(),
    sampleConversation({
      id: 'conv-2',
      platform: 'claude',
      title: 'Notas de arquitectura',
      url: 'https://claude.ai/chat/conv-2',
      folderId: 'folder-1',
      tagIds: ['tag-1'],
      messages: [{ id: 'm1', role: 'user', content: 'Explica IndexedDB' }],
    }),
  ];

  const context = {
    folders: [
      {
        id: 'folder-1',
        name: 'Trabajo',
        parentId: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    tags: [
      {
        id: 'tag-1',
        name: 'backend',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
  };

  it('encuentra por título, mensaje, carpeta o etiqueta', () => {
    expect(searchConversations(conversations, 'kioto', context)).toHaveLength(1);
    expect(searchConversations(conversations, 'indexeddb', context)[0]?.id).toBe('conv-2');
    expect(searchConversations(conversations, 'trabajo', context)[0]?.id).toBe('conv-2');
    expect(searchConversations(conversations, 'backend', context)[0]?.id).toBe('conv-2');
  });

  it('devuelve todas las conversaciones si la query está vacía', () => {
    expect(searchConversations(conversations, '   ', context)).toHaveLength(2);
  });
});
