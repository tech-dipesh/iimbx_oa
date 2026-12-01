import { tokens } from "@/docs/pick"
const rule = (key: string, all: string[], none = "") => ({ key, all: all.map(tokens), none: tokens(none) })
const topics = [
  rule("pass_score", ["pass passing", "score scores mark marks percent percentage minimum threshold requirement required cutoff"], "distinction capstone quiz quizzes"),
  rule("late_policy", ["late", "submit submitted submission submissions"]),
  rule("capstone_due", ["capstone", "due deadline date"], "late"),
  rule("exam_book", ["exam", "book closed open notes calculator"]),
  rule("exam_date", ["exam", "date schedule scheduled slot"]),
  rule("exam_device", ["exam", "ipad iphone mobile phone tablet android"]),
  rule("fee", ["cost price fee fees pay paid charge"]),
  rule("refund", ["refund refunded drop dropped withdraw cancel"]),
  rule("quiz_miss", ["quiz quizzes", "miss missed skip skipped"]),
]
const plain = (q: string) => [...tokens(q)].sort().join(",")
function topic(q: string) {
  if (q.length > 150) return ""
  const t = tokens(q)
  const found = topics.filter((r) => r.all.every((g) => [...g].some((w) => t.has(w))) && ![...r.none].some((w) => t.has(w)))
  return found.map((r) => r.key).sort().join("+")
}
export function keyOf(question: string, prev?: string) {
  const own = topic(question)
  if (own) return own
  const base = plain(question)
  return prev ? `${topic(prev) || plain(prev)}>${base}` : base
}
