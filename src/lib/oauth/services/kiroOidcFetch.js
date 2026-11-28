import { fetch, ProxyAgent } from "undici";

let dispatcher;

export function kiroOidcFetch(url, options) {
  const proxyUrl = process.env.OAUTH_PROXY_URL?.trim();
  if (!proxyUrl) return globalThis.fetch(url, options);
  dispatcher ??= new ProxyAgent(proxyUrl);
  return fetch(url, { ...options, dispatcher });
}