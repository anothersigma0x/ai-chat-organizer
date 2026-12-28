import { resolveAdapter } from '../../lib/adapters';
import { isExtensionMessage } from '../../lib/messages';

export default defineContentScript({
  matches: ['https://chatgpt.com/*', 'https://claude.ai/*'],
  runAt: 'document_idle',
  main() {
    browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!isExtensionMessage(message) || message.type !== 'EXTRACT_CONVERSATION') {
        return undefined;
      }

      const adapter = resolveAdapter(location.href);
      const conversation = adapter?.extractFromDocument(document, location.href) ?? null;
      sendResponse(conversation);
      return undefined;
    });
  },
});
