import type { ConversationAdapter } from './types';
import { chatgptAdapter } from './chatgpt';
import { claudeAdapter } from './claude';

export const adapters: ConversationAdapter[] = [chatgptAdapter, claudeAdapter];

export function resolveAdapter(url: string): ConversationAdapter | null {
  return adapters.find((adapter) => adapter.matches(url)) ?? null;
}

export { chatgptAdapter } from './chatgpt';
export { claudeAdapter } from './claude';
export type { ConversationAdapter } from './types';
