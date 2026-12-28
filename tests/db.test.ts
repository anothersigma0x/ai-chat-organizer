import { beforeEach, describe, expect, it } from 'vitest';
import {
  assignFolder,
  createFolder,
  createTag,
  getConversation,
  getLibrarySnapshot,
  listConversations,
  resetDatabaseForTests,
  saveExtractedConversation,
  setConversationTags,
} from '../lib/db';
import { sampleExtracted } from './helpers';

describe('IndexedDB storage', () => {
  beforeEach(async () => {
    await resetDatabaseForTests();
  });

  it('guarda y recupera una conversación extraída', async () => {
    const saved = await saveExtractedConversation(sampleExtracted());
    const loaded = await getConversation('chatgpt', 'conv-1');

    expect(saved.title).toBe('Plan de viaje');
    expect(loaded?.messages).toHaveLength(2);
    expect(await listConversations()).toHaveLength(1);
  });

  it('conserva carpeta y etiquetas al volver a guardar el mismo chat', async () => {
    await saveExtractedConversation(sampleExtracted());
    const folder = await createFolder('Viajes');
    const tag = await createTag('japón');
    await assignFolder('chatgpt', 'conv-1', folder.id);
    await setConversationTags('chatgpt', 'conv-1', [tag.id]);

    const updated = await saveExtractedConversation(
      sampleExtracted({ title: 'Plan de viaje actualizado' }),
    );

    expect(updated.title).toBe('Plan de viaje actualizado');
    expect(updated.folderId).toBe(folder.id);
    expect(updated.tagIds).toEqual([tag.id]);
  });

  it('expone un snapshot de la biblioteca', async () => {
    await saveExtractedConversation(sampleExtracted());
    await createFolder('Trabajo');
    await createTag('urgente');

    const snapshot = await getLibrarySnapshot();
    expect(snapshot.conversations).toHaveLength(1);
    expect(snapshot.folders[0]?.name).toBe('Trabajo');
    expect(snapshot.tags[0]?.name).toBe('urgente');
  });
});
