import { beforeEach, describe, expect, it } from 'vitest';
import { exportBackup, importBackup, parseBackupPayload } from '../lib/db/backup';
import {
  createFolder,
  createTag,
  getConversation,
  listConversations,
  putConversation,
  resetDatabaseForTests,
  saveExtractedConversation,
} from '../lib/db';
import { sampleConversation, sampleExtracted } from './helpers';

describe('backup y restore', () => {
  beforeEach(async () => {
    await resetDatabaseForTests();
  });

  it('exporta la biblioteca completa', async () => {
    await saveExtractedConversation(sampleExtracted());
    await createFolder('Archivo');
    await createTag('idea');

    const backup = await exportBackup();
    expect(backup.version).toBe(1);
    expect(backup.conversations).toHaveLength(1);
    expect(backup.folders).toHaveLength(1);
    expect(backup.tags).toHaveLength(1);
  });

  it('deduplica conversaciones por plataforma e id al restaurar', async () => {
    await putConversation(
      sampleConversation({
        title: 'Versión local',
        updatedAt: '2026-01-03T00:00:00.000Z',
      }),
    );

    const result = await importBackup({
      version: 1,
      exportedAt: '2026-01-04T00:00:00.000Z',
      conversations: [
        sampleConversation({
          title: 'Versión antigua',
          updatedAt: '2026-01-01T00:00:00.000Z',
        }),
        sampleConversation({
          id: 'conv-2',
          title: 'Nueva conversación',
          url: 'https://chatgpt.com/c/conv-2',
        }),
        sampleConversation({
          id: 'conv-2',
          title: 'Nueva conversación duplicada en el archivo',
          url: 'https://chatgpt.com/c/conv-2',
          updatedAt: '2026-01-05T00:00:00.000Z',
        }),
      ],
      folders: [],
      tags: [],
    });

    const conversations = await listConversations();
    const original = await getConversation('chatgpt', 'conv-1');
    const imported = await getConversation('chatgpt', 'conv-2');

    expect(result.conversations.inserted).toBe(1);
    expect(result.conversations.skipped).toBe(1);
    expect(conversations).toHaveLength(2);
    expect(original?.title).toBe('Versión local');
    expect(imported?.title).toBe('Nueva conversación duplicada en el archivo');
  });

  it('actualiza una conversación si el backup es más reciente', async () => {
    await putConversation(sampleConversation({ title: 'Local' }));

    const result = await importBackup({
      version: 1,
      exportedAt: '2026-02-01T00:00:00.000Z',
      conversations: [
        sampleConversation({
          title: 'Remota más nueva',
          updatedAt: '2026-03-01T00:00:00.000Z',
        }),
      ],
      folders: [],
      tags: [],
    });

    expect(result.conversations.updated).toBe(1);
    expect((await getConversation('chatgpt', 'conv-1'))?.title).toBe('Remota más nueva');
  });

  it('omite carpetas y etiquetas que ya existen', async () => {
    const folder = await createFolder('Trabajo');
    const tag = await createTag('cliente');

    const result = await importBackup({
      version: 1,
      exportedAt: '2026-01-04T00:00:00.000Z',
      conversations: [],
      folders: [folder, { ...folder, name: 'Trabajo duplicado' }],
      tags: [tag],
    });

    expect(result.folders.skipped).toBe(1);
    expect(result.tags.skipped).toBe(1);
  });

  it('rechaza copias de seguridad inválidas', () => {
    expect(() => parseBackupPayload({ version: 2 })).toThrow(/no soportada/i);
    expect(() => parseBackupPayload(null)).toThrow(/objeto JSON/i);
  });
});
