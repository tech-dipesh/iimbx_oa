import { z } from "zod"
import { chatBody } from "@/chat/schema"
import { answer } from "@/chat/service"
import { stats } from "@/chat/store"
import { HttpError, busy, withErrorHandling } from "@/infra/catch"
import { limited } from "@/infra/limit"
export const dynamic = "force-dynamic"
export const GET = withErrorHandling(async () => Response.json({ ...stats }))
export const POST = withErrorHandling(async (req) => {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local"
  if (limited(ip)) throw new HttpError(429, busy)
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
