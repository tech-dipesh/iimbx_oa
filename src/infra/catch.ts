type Handler = (req: Request) => Promise<Response>
export const busy = "Many students are asking right now. Please try again in a minute."
export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}
export const withErrorHandling = (handler: Handler): Handler => async (req) => {
  try {
    return await handler(req)
  } catch (err) {
    if (err instanceof HttpError) return Response.json({ error: err.message }, { status: err.status })
    console.error(err)
    return Response.json({ error: "something went wrong" }, { status: 500 })
  }
}
