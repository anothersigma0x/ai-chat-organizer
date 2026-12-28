import { describe, expect, it } from 'vitest';
import { chatgptAdapter } from '../lib/adapters/chatgpt';
import { claudeAdapter } from '../lib/adapters/claude';
import { resolveAdapter } from '../lib/adapters';
import { documentFromHtml } from './helpers';

describe('adapters', () => {
  it('resuelve el adaptador según el host', () => {
    expect(resolveAdapter('https://chatgpt.com/c/abc')?.platform).toBe('chatgpt');
    expect(resolveAdapter('https://claude.ai/chat/xyz')?.platform).toBe('claude');
    expect(resolveAdapter('https://example.com')).toBeNull();
  });

  it('extrae id, título y mensajes de un DOM de ChatGPT', () => {
    const url = 'https://chatgpt.com/c/abc-123';
    const document = documentFromHtml(
      `<!doctype html>
      <html>
        <head><title>Ideas de producto | ChatGPT</title></head>
        <body>
          <main>
            <div data-message-author-role="user">Quiero organizar mis chats</div>
            <div data-message-author-role="assistant">Puedes exportarlos a Markdown.</div>
          </main>
        </body>
      </html>`,
      url,
    );

    const extracted = chatgptAdapter.extractFromDocument(document, url);
    expect(extracted?.id).toBe('abc-123');
    expect(extracted?.title).toBe('Ideas de producto');
    expect(extracted?.messages.map((message) => message.role)).toEqual(['user', 'assistant']);
    expect(extracted?.messages[1]?.content).toContain('Markdown');
  });

  it('extrae id y turnos de un DOM de Claude', () => {
    const url = 'https://claude.ai/chat/claude-99';
    const document = documentFromHtml(
      `<!doctype html>
      <html>
        <head><title>Resumen semanal - Claude</title></head>
        <body>
          <main>
            <div data-testid="user-message">Resume la reunión</div>
            <div data-testid="assistant-message">Estos fueron los acuerdos.</div>
          </main>
        </body>
      </html>`,
      url,
    );

    const extracted = claudeAdapter.extractFromDocument(document, url);
    expect(extracted?.id).toBe('claude-99');
    expect(extracted?.title).toBe('Resumen semanal');
    expect(extracted?.messages).toHaveLength(2);
    expect(extracted?.messages[0]?.role).toBe('user');
    expect(extracted?.messages[1]?.role).toBe('assistant');
  });

  it('devuelve null si la URL no contiene un id de conversación', () => {
    const document = documentFromHtml('<html><body></body></html>', 'https://chatgpt.com/');
    expect(chatgptAdapter.extractFromDocument(document, 'https://chatgpt.com/')).toBeNull();
    expect(claudeAdapter.extractFromDocument(document, 'https://claude.ai/new')).toBeNull();
  });
});
