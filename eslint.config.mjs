import js from "@eslint/js"
import tseslint from "typescript-eslint"
import { defineConfig } from "eslint/config"
export default defineConfig({ ignores: [".next", "node_modules", "next-env.d.ts"] }, js.configs.recommended, tseslint.configs.strict)
