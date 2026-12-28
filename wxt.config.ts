import { defineConfig } from 'wxt';

const CHATGPT_MATCH = 'https://chatgpt.com/*';
const CLAUDE_MATCH = 'https://claude.ai/*';

export default defineConfig({
  manifestVersion: 3,
  manifest: {
    name: 'AI Chat Organizer',
    description:
      'Organiza y exporta conversaciones de ChatGPT y Claude de forma 100% local.',
    permissions: ['storage', 'sidePanel'],
    host_permissions: [CHATGPT_MATCH, CLAUDE_MATCH],
    action: {
      default_title: 'AI Chat Organizer',
    },
  },
});
