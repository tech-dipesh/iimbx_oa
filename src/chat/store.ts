export interface Reply { answer: string; sources: string[]; covered: boolean }
export const stats = { asked: 0, calls: 0, cache: 0 }
export const inflight = new Map<string, Promise<Reply>>()
const saved = new Map<string, Reply>()
export const recall = (key: string) => saved.get(key)
export function remember(key: string, reply: Reply) {
  saved.set(key, reply)
  const oldest = saved.keys().next().value
  if (saved.size > 500 && oldest !== undefined) saved.delete(oldest)
}
