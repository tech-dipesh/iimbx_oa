import "dotenv/config"
import { z } from "zod"
const schema = z.object({ GEMINI_KEY: z.string("Please enter a GEMINI_KEY"), MODEL: z.string("Please enter a MODEL") })
const parsed = schema.safeParse(process.env)
if (!parsed.success) {
  const keys = Object.keys(z.flattenError(parsed.error).fieldErrors)
  console.error("please enter these env keys, they are missing or invalid and the server won't work:", keys)
  throw new Error(`missing env keys: ${keys.join(", ")}`)
}
export const env = parsed.data
