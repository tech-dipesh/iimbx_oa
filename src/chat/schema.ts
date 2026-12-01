import { z } from "zod"
const req = (name: string) => z.string(`Please enter a ${name}`)
const turn = z.object({
  role: z.enum(["user", "model"], "Please enter a valid role, for example user"),
  text: req("message").max(2000, "Please enter a message under 2000 characters"),
})
export const chatBody = z.object({
  question: req("question").trim().min(1, "Please enter a question").max(500, "Please enter a question under 500 characters"),
  history: z.array(turn, "Please enter a valid history list").max(20, "Please send at most 20 history messages").default([]),
})
export type Turn = z.infer<typeof turn>
