import { z } from "zod"
import { chatBody } from "@/chat/schema"
import { answer } from "@/chat/service"
import { withErrorHandling } from "@/infra/catch"
export const POST = withErrorHandling(async (req) => {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Please send a valid JSON body" }, { status: 400 })
  }
  const parsed = chatBody.safeParse(body)
  if (!parsed.success) return Response.json({ error: z.flattenError(parsed.error) }, { status: 400 })
  const { question, history } = parsed.data
  return Response.json(await answer(question, history))
})
