"use client"
import { useEffect, useRef, useState } from "react"
import type { SubmitEvent } from "react"
interface Message { role: "user" | "model"; text: string; sources?: string[]; covered?: boolean; error?: boolean }
interface Convo { id: string; title: string; messages: Message[] }
interface Stats { asked: number; calls: number; cache: number }
interface Reply { answer: string; sources: string[]; covered: boolean; stats?: Stats; error?: unknown }
const KEY = "chats"
const failed: Message = { role: "model", text: "Something went wrong, please try again.", error: true }
async function ask(question: string, history: Pick<Message, "role" | "text">[]): Promise<[Message, Stats?]> {
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, history }), signal: AbortSignal.timeout(15000) })
    const data: Reply = await res.json()
    if (res.ok) return [{ role: "model", text: data.answer, sources: data.sources, covered: data.covered }, data.stats]
    console.error(`chat request failed with ${res.status}`, data.error)
    return [res.status === 429 && typeof data.error === "string" ? { ...failed, text: data.error } : failed]
  } catch (err) {
    console.error(err)
    return [err instanceof DOMException && err.name === "TimeoutError" ? { ...failed, text: "The request took too long, please try again." } : failed]
  }
}
function Counter({ full, short, value }: { full: string; short: string; value: number }) {
  return (
    <div aria-label={`${full}: ${value}`} className="whitespace-nowrap">
      <span className="text-muted"><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{full}</span></span> <span className="font-mono">{value}</span>
    </div>
  )
}
function Bubble({ m }: { m: Message }) {
  if (m.role === "user") return <div className="max-w-[85%] self-end whitespace-pre-wrap border border-line bg-surface px-3.5 py-2.5 wrap-break-word">{m.text}</div>
  if (m.error || m.covered === false) {
    return (
      <div className="flex max-w-[90%] flex-col gap-1 border border-dashed border-muted px-3.5 py-2.5">
        {m.covered === false && <div className="font-mono text-xs text-muted">Not in the course documents</div>}
        <div className="text-muted wrap-break-word">{m.text}</div>
      </div>
    )
  }
  return (
    <div className="flex max-w-[90%] flex-col gap-2">
      <div className="whitespace-pre-wrap wrap-break-word">{m.text}</div>
      <div className="flex flex-wrap gap-1.5">
        {m.sources?.map((file) => <span key={file} className="border border-line px-2 py-0.5 font-mono text-xs text-muted break-all">{file}</span>)}
      </div>
    </div>
  )
}
export function ChatPage() {
  const [convos, setConvos] = useState<Convo[]>([])
  const [activeId, setActiveId] = useState("")
  const [text, setText] = useState("")
  const [ready, setReady] = useState(false)
  const [sending, setSending] = useState(false)
  const [menu, setMenu] = useState(false)
  const [stats, setStats] = useState<Stats>({ asked: 0, calls: 0, cache: 0 })
  const lock = useRef(false)
  const end = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const active = convos.find((c) => c.id === activeId)
  const messages = active?.messages ?? []
  useEffect(() => {
    try {
      const saved: Convo[] = JSON.parse(localStorage.getItem(KEY) ?? "[]")
      if (Array.isArray(saved)) {
        setConvos(saved)
        setActiveId(saved[0]?.id ?? "")
      }
    } catch (err) {
      console.error(err)
    }
    setReady(true)
  }, [])
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/chat", { signal: AbortSignal.timeout(15000) })
        const data: Stats = await res.json()
        if (res.ok) setStats(data)
      } catch (err) {
        console.error(err)
      }
    }
    load()
  }, [])
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(KEY, JSON.stringify(convos))
    } catch (err) {
      console.error(err)
    }
  }, [convos, ready])
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length, activeId, sending])
  useEffect(() => {
    if (!sending && messages.length) input.current?.focus()
  }, [sending])
  async function send(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const question = text.trim()
    if (!question || lock.current) return
    lock.current = true
    setSending(true)
    setText("")
    const id = activeId || crypto.randomUUID()
    const prior = messages.filter((m, i) => !m.error && !messages[i + 1]?.error)
    const history = prior.slice(-6).map((m) => ({ role: m.role, text: m.text }))
    const add = (msg: Message) => setConvos((all) => (all.some((c) => c.id === id) ? all.map((c) => (c.id === id ? { ...c, messages: [...c.messages, msg] } : c)) : [{ id, title: question, messages: [msg] }, ...all]))
    setActiveId(id)
    add({ role: "user", text: question })
    const [reply, next] = await ask(question, history)
    add(reply)
    if (next) setStats(next)
    lock.current = false
    setSending(false)
  }
  const pick = (id: string) => {
    setActiveId(id)
    setMenu(false)
  }
  return (
    <div className="flex h-dvh">
      {menu && <button aria-label="Close chats" onClick={() => setMenu(false)} className="fixed inset-0 z-10 bg-black/40 md:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-20 flex w-64 flex-col gap-2 border-r border-line bg-bg p-4 md:static md:translate-x-0 ${menu ? "" : "-translate-x-full"}`}>
        <button disabled={sending} onClick={() => pick("")} className="min-h-11 border border-line px-3 text-left font-semibold disabled:cursor-not-allowed disabled:text-muted">+ New chat</button>
        <div className="pb-1 pt-3 font-mono text-xs text-muted">Chats</div>
        <div className="flex flex-col gap-1 overflow-y-auto">
          {convos.map((c) => (
            <button key={c.id} disabled={sending} onClick={() => pick(c.id)} className={`min-h-11 truncate border px-3 text-left text-sm disabled:cursor-not-allowed ${c.id === activeId ? "border-line bg-surface" : "border-transparent"}`}>{c.title}</button>
          ))}
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 px-3 md:px-6">
          <div className="flex min-w-0 items-center gap-1">
            <button aria-label="Open chats" title="Open chats" onClick={() => setMenu(true)} className="flex size-11 shrink-0 items-center justify-center md:hidden">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 5h14M3 10h14M3 15h14" /></svg>
            </button>
            <h1 className="hidden truncate font-bold sm:block">DPM-101 Helpdesk</h1>
          </div>
          <div className="flex shrink-0 gap-3 text-xs sm:gap-5 sm:text-sm">
            <Counter full="Questions asked" short="Asked" value={stats.asked} />
            <Counter full="Gemini calls" short="Calls" value={stats.calls} />
            <Counter full="From cache" short="Cache" value={stats.cache} />
          </div>
        </header>
        <section className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
            {messages.map((m, i) => <Bubble key={i} m={m} />)}
            {sending && (
              <div role="status" className="flex items-center gap-2.5 text-sm text-muted">
                <span className="flex gap-1">
                  <span className="size-1.75 animate-pulse bg-fg" />
                  <span className="size-1.75 animate-pulse bg-fg [animation-delay:150ms]" />
                  <span className="size-1.75 animate-pulse bg-fg [animation-delay:300ms]" />
                </span>
                Looking through the course documents
              </div>
            )}
            <div ref={end} />
          </div>
        </section>
        <form onSubmit={send} className="flex shrink-0 flex-col items-center gap-2 px-4 pb-5 pt-3 md:px-6">
          <div className="flex w-full max-w-3xl gap-2">
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} disabled={sending} maxLength={500} aria-label="Question" placeholder="Ask about rules, deadlines or the exam" className="h-12 min-w-0 flex-1 border border-line bg-surface px-3.5 text-base disabled:text-muted" />
            <button type="submit" disabled={sending} className="h-12 bg-primary px-5 font-bold text-white disabled:cursor-not-allowed disabled:bg-line disabled:text-muted">{sending ? "Sending" : "Send"}</button>
          </div>
          <p className="text-xs text-muted">Answers come only from the course documents.</p>
        </form>
      </main>
    </div>
  )
}
