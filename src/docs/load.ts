import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"
export interface Section { file: string; doc: string; updated: string; title: string; body: string }
interface Doc { file: string; head: string; sections: Section[] }
const dir = join(process.cwd(), "course_docs")
const notOfficial = (title: string, body: string) => /unmoderated|raw export/i.test(title) || /not official (course )?policy/i.test(body)
const field = (head: string, key: string) => head.match(new RegExp(`^${key}:\\s*(.+)$`, "m"))?.[1] ?? ""
async function read(file: string): Promise<Doc> {
  const raw = await readFile(join(dir, file), "utf8")
  const [head = "", ...chunks] = raw.replace(/\r\n/g, "\n").split(/^(?=\d+\. [A-Z])/m)
  const doc = field(head, "DOCUMENT")
  const updated = field(head, "LAST UPDATED")
  const parsed = chunks.map((chunk) => {
    const [title = "", ...rest] = chunk.split("\n")
    return { file, doc, updated, title: title.trim(), body: rest.join("\n").trim() }
  })
  return { file, head, sections: parsed.filter((s) => !notOfficial(s.title, s.body)) }
}
const text = (d: Doc) => [d.head, ...d.sections.map((s) => s.body)].join("\n")
const replaced = (d: Doc) => Array.from(text(d).matchAll(/supersedes\s+"([^"]+\.txt)"/gi), (m) => m[1])
async function build() {
  const names = await readdir(dir)
  const files = names.filter((f) => f.endsWith(".txt")).sort()
  const docs = await Promise.all(files.map((f) => read(f)))
  const old = new Set(docs.flatMap(replaced))
  const current = docs.filter((d) => !old.has(d.file))
  return current.flatMap((d) => d.sections)
}
let cache: Promise<Section[]> | undefined
export const loadSections = () => (cache ??= build())
