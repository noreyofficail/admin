/**
 * Build-time addresses. Vite compiles `import.meta.env` into the bundle, so they are fixed per
 * build; vite.config.ts fills in the live addresses when a production build has none set.
 */
function origin(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env.`);
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error(`${name} must use http or https.`);
  return value.replace(/\/+$/, "");
}

export const env = {
  /** Norey API, e.g. https://norey-api.app.aletcloud.com */
  apiUrl: origin("VITE_API_URL"),
  /** Public website, e.g. https://norey.app.aletcloud.com */
  webUrl: origin("VITE_WEB_URL"),
} as const;
