type RuntimeEnv = {
  VITE_API_BASE_URL?: string
  VITE_MIDDLEWARE_WEB_URL?: string
}

declare global {
  interface Window {
    /** set by /env.js, which the container writes from .env.docker on the VPS every time it starts */
    __ENV__?: RuntimeEnv
  }
}

/**
 * Config read when the page loads, so one image serves dev and production with their own backend: /env.js on the
 * server first, then Vite's .env (local `npm run dev`, where public/env.js is empty).
 */
export function runtimeEnv(key: keyof RuntimeEnv): string | undefined {
  return window.__ENV__?.[key]?.trim() || (import.meta.env[key] as string | undefined) || undefined
}
