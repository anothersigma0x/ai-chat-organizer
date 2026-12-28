import { describe, expect, it } from 'vitest';
import { exportConversationJson } from '../lib/exporters/json';
import { exportConversationMarkdown } from '../lib/exporters/markdown';
import { exportConversationPrintHtml } from '../lib/exporters/print';
import { sampleConversation } from './helpers';

describe('exporters', () => {
  const conversation = sampleConversation({
    title: 'Nota: Kioto',
    tagIds: ['tag-1'],
    folderId: 'folder-1',
  });

  it('genera Markdown listo para Obsidian con frontmatter YAML', () => {
    const markdown = exportConversationMarkdown(conversation, {
      folder: {
        id: 'folder-1',
        name: 'Viajes',
        parentId: null,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      tags: [
        {
          id: 'tag-1',
          name: 'japón',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });

    expect(markdown.startsWith('---\n')).toBe(true);
    expect(markdown).toContain('title: "Nota: Kioto"');
    expect(markdown).toContain('platform: chatgpt');
    expect(markdown).toContain('folder: Viajes');
    expect(markdown).toContain('  - japón');
    expect(markdown).toContain('# Nota: Kioto');
    expect(markdown).toContain('## Usuario');
    expect(markdown).toContain('## Asistente');
    expect(markdown).toContain('Fushimi Inari y Arashiyama.');
  });

  it('serializa la conversación a JSON estable', () => {
    const json = exportConversationJson(conversation);
    expect(JSON.parse(json)).toMatchObject({
      id: 'conv-1',
      platform: 'chatgpt',
      title: 'Nota: Kioto',
    });
  });

  it('genera una vista HTML imprimible y escapa el contenido', () => {
    const html = exportConversationPrintHtml(
      sampleConversation({
        title: '<script>alert(1)</script>',
        messages: [{ id: 'm1', role: 'user', content: 'Hola <b>mundo</b>' }],
      }),
    );

    expect(html).toContain('<title>&lt;script&gt;alert(1)&lt;/script&gt;</title>');
    expect(html).toContain('Hola &lt;b&gt;mundo&lt;/b&gt;');
    expect(html).toContain('window.print()');
    expect(html).toContain('@media print');
  });
});
