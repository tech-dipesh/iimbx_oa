const hits = new Map<string, { n: number; end: number }>()
export function limited(ip: string) {
  const now = Date.now()
  const hit = hits.get(ip)
  if (!hit || hit.end < now) {
    if (hits.size > 5000) for (const [k, v] of hits) if (v.end < now) hits.delete(k)
    hits.set(ip, { n: 1, end: now + 60000 })
    return false
  }
  hit.n++
  return hit.n > 20
}
