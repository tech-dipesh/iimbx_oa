type Handler = (req: Request) => Promise<Response>
export const withErrorHandling = (handler: Handler): Handler => async (req) => {
  try {
    return await handler(req)
  } catch (err) {
    console.error(err)
    return Response.json({ error: "something went wrong" }, { status: 500 })
  }
}
