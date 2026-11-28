import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

function offlineCache(): Plugin {
  return {
    name: "mickie-cafe-offline",
    apply: "build",
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const publicAssets = ["manifest.webmanifest", "favicon.svg", "icon-192.png", "icon-512.png"];
        // Cloudflare redirects /index.html to /. Cache the canonical response.
        const shell = "./";
        const assets = [shell, ...Object.keys(bundle).filter((name) => name.startsWith("assets/")), ...publicAssets];
        const hash = createHash("sha256").update(JSON.stringify(assets)).update(readFileSync("index.html"));
        publicAssets.forEach((name) => hash.update(readFileSync("public/" + name)));
        const version = hash.digest("hex").slice(0, 12);
        this.emitFile({
          type: "asset",
          fileName: "service-worker.js",
          source: [
            "const prefix = 'mickie-cafe-shell-';",
            "const cacheName = prefix + " + JSON.stringify(version) + ";",
            "const assets = " + JSON.stringify(assets) + ";",
            "const scope = self.registration.scope;",
            "const shell = new URL(" + JSON.stringify(shell) + ", scope);",
            "self.addEventListener('install', (event) => {",
            "  event.waitUntil(caches.open(cacheName).then((cache) =>",
            "    cache.addAll(assets.map((name) => new Request(new URL(name, scope), { cache: 'reload', redirect: 'error' })))));",
            "});",
            "self.addEventListener('activate', (event) => {",
            "  event.waitUntil(caches.keys().then((keys) => Promise.all(keys",
            "    .filter((key) => key.startsWith(prefix) && key !== cacheName)",
            "    .map((key) => caches.delete(key)))).then(() => self.clients.claim()));",
            "});",
            "self.addEventListener('fetch', (event) => {",
            "  const { request } = event;",
            "  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;",
            "  if (request.mode === 'navigate') {",
            "    event.respondWith(caches.open(cacheName).then(async (cache) =>",
            "      (await cache.match(shell)) || fetch(request)));",
            "  } else if (assets.some((name) => new URL(name, scope).href === request.url)) {",
            "    event.respondWith(caches.open(cacheName).then(async (cache) =>",
            "      (await cache.match(request)) || fetch(request)));",
            "  }",
            "});",
          ].join("\n"),
        });
      },
    },
  };
}

export default defineConfig({ plugins: [react(), offlineCache()] });
