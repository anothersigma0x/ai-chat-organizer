import type { Conversation } from '../types';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function roleLabel(role: Conversation['messages'][number]['role']): string {
  switch (role) {
    case 'user':
      return 'Usuario';
    case 'assistant':
      return 'Asistente';
    case 'system':
      return 'Sistema';
  }
}

export function exportConversationPrintHtml(conversation: Conversation): string {
  const messages = conversation.messages
    .map((message) => {
      const content = escapeHtml(message.content).replaceAll('\n', '<br />');
      return `<article class="message message-${message.role}">
        <h2>${roleLabel(message.role)}</h2>
        <p>${content}</p>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(conversation.title)}</title>
    <style>
      :root {
        color-scheme: light;
        font-family: "Iowan Old Style", "Palatino Linotype", Palatino, serif;
        line-height: 1.5;
        color: #1b1b1b;
      }
      body {
        margin: 0 auto;
        max-width: 760px;
        padding: 32px 24px 64px;
      }
      header {
        border-bottom: 1px solid #d7d1c7;
        margin-bottom: 24px;
        padding-bottom: 16px;
      }
      h1 { font-size: 28px; margin: 0 0 8px; }
      .meta { color: #5c564e; font-size: 14px; }
      .toolbar { margin: 16px 0 24px; }
      button {
        background: #1f4d3a;
        border: 0;
        border-radius: 6px;
        color: white;
        cursor: pointer;
        font: inherit;
        padding: 8px 14px;
      }
      .message { margin: 0 0 20px; page-break-inside: avoid; }
      .message h2 {
        font-family: ui-sans-serif, system-ui, sans-serif;
        font-size: 12px;
        letter-spacing: 0.08em;
        margin: 0 0 6px;
        text-transform: uppercase;
      }
      .message-user h2 { color: #1f4d3a; }
      .message-assistant h2 { color: #7a3e12; }
      .message p { margin: 0; white-space: normal; }
      @media print {
        .toolbar { display: none; }
        body { padding: 0; }
      }
    </style>
  </head>
  <body>
    <header>
      <h1>${escapeHtml(conversation.title)}</h1>
      <p class="meta">
        ${escapeHtml(conversation.platform)} ·
        <a href="${escapeHtml(conversation.url)}">${escapeHtml(conversation.url)}</a><br />
        Guardada: ${escapeHtml(conversation.savedAt)}
      </p>
    </header>
    <div class="toolbar">
      <button type="button" onclick="window.print()">Imprimir / Guardar PDF</button>
    </div>
    ${messages}
  </body>
</html>
`;
}
