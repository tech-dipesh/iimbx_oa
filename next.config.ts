import type { NextConfig } from "next"
const config: NextConfig = { outputFileTracingIncludes: { "/api/chat": ["./course_docs/**/*"] } }
export default config
