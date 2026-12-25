/** three 와 이 폴더를 내주는 작은 서버와 그것을 여는 크로미엄. 굽기와 시안 찍기가 함께 쓴다. */
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const three = path.dirname(createRequire(import.meta.url).resolve("three"));
const PAGE = `<!doctype html><meta charset="utf-8"><body><script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script>
<script type="module">import { createStudio } from "/art/scene.mjs"; try { window.studio = createStudio({ patternScale: Number(new URLSearchParams(location.search).get("scale") ?? 1500) }); } catch (e) { window.failed = String(e.stack ?? e); }</script>`;

export async function openStudio({ scale = 1500 } = {}) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/") return res.setHeader("content-type", "text/html").end(PAGE);
    const file = url.pathname.startsWith("/three/") ? path.join(three, path.basename(url.pathname)) : path.join(here, path.basename(url.pathname));
    try {
      res.setHeader("content-type", "text/javascript").end(await readFile(file));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.error(m.text().slice(0, 1500)); });
  await page.goto(`http://127.0.0.1:${server.address().port}/?scale=${scale}`);
  await page.waitForFunction(() => window.studio || window.failed, null, { timeout: 120_000 });
  const failed = await page.evaluate(() => window.failed);
  if (failed) throw new Error(failed);
  return { page, close: async () => { await browser.close(); server.close(); } };
}
