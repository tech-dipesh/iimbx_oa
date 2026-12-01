import { setTimeout as sleep } from "node:timers/promises"
const url = process.argv[2] ?? "http://localhost:3000/api/chat"
const questions = [
  "What is the minimum score needed to pass the course and get a Verified Certificate?",
  "What is the minimum score needed to pass the course and get a Verified Certificate?",
  "how much do i need to score to pass dpm-101?",
  "What happens if I submit my Capstone project 1 day late?",
  "When is the Capstone Product Case due?",
  "Is the final exam open-book or closed-book, and when is it scheduled?",
  "Can I take the proctored final exam on my iPad or mobile phone?",
  "How much does the Verified Certificate track cost?",
  "If I pay the Rs. 1,500 fee and drop the course in Week 2, how do I get a refund?",
  "How many weekly quizzes are there, and what if I miss one?",
  "Does this course teach SQL database indexing and Kubernetes deployment?",
  "Who won the cricket match last night?",
]
const history: { role: "user" | "model"; text: string }[] = []
for (const [i, question] of questions.entries()) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, history: history.slice(-6) }) })
  const data: { answer: string; sources: string[]; covered: boolean } = await res.json()
  console.log(`Q${i + 1}: ${question}\nA: ${res.ok ? data.answer : `error ${res.status}`}\nsources: ${data.sources?.join(", ") || "none"}\n`)
  if (res.ok) history.push({ role: "user", text: question }, { role: "model", text: data.answer })
  await sleep(3000)
}
const stats: { asked: number; calls: number; cache: number } = await (await fetch(url)).json()
console.log(`asked ${stats.asked} | gemini calls ${stats.calls} | from cache ${stats.cache}`)
