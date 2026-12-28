export function createId(prefix: string): string {
  const random = crypto.randomUUID();
  return `${prefix}_${random}`;
}

export function conversationKey(platform: string, id: string): string {
  return `${platform}:${id}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
