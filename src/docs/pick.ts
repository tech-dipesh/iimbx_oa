import type { Section } from "@/docs/load"
const stop = new Set("the and for are was were what when where which who how does did can could would should will you your with that this have has had from not any all about into over per get need needs much many dpm 101".split(" "))
const stem = (w: string) => {
  const base = w.length > 4 ? w.replace(/(ing|ed|es)$/, "") : w
  const plain = base.length > 3 && base.endsWith("s") && !base.endsWith("ss") ? base.slice(0, -1) : base
  return plain.length > 3 ? plain.replace(/e$/, "") : plain
}
export const tokens = (text: string) => {
  const list = text.toLowerCase().split(/[^a-z0-9]+/)
  const kept = list.filter((w) => w.length > 2 && !stop.has(w))
  return new Set(kept.map(stem))
}
export function pick(sections: Section[], question: string, prev = ""): Section[] {
  const q = tokens(question)
  const p = tokens(prev)
  const scored = sections.map((s) => {
    const t = tokens(`${s.title} ${s.body}`)
    const hits = (set: Set<string>) => [...set].filter((w) => t.has(w)).length
    return { s, score: hits(q) * 2 + hits(p) }
  })
  const ranked = scored.sort((a, b) => b.score - a.score)
  if (!ranked[0]?.score) return sections
  const top = ranked.slice(0, 4).filter((r) => r.score > 0)
  return top.map((r) => r.s)
}
