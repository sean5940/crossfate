/**
 * jsdom 에서는 vite 가 `new URL(…, import.meta.url)` 을 http 주소로 바꿔 시험 도움이 파일을 읽을 때 던진다.
 * http 주소가 오면 저장소 안의 파일 경로로 되돌리는 `node:url` 대역이다.
 */

import path from "node:path";

type NodeUrl = typeof import("node:url");

export function nodeUrlModuleForJsdom(original: NodeUrl) {
  const fileURLToPath = (url: string | URL): string => {
    if (String(url).startsWith("file:")) return original.fileURLToPath(url);
    const pathname = decodeURIComponent(new URL(String(url)).pathname);
    if (pathname.startsWith("/@fs/")) return pathname.slice("/@fs".length);
    // vite 는 저장소 루트를 뺀 경로를 준다. 시험은 저장소 루트에서 돈다.
    return pathname.startsWith(`${process.cwd()}/`) ? pathname : path.join(process.cwd(), pathname);
  };
  return { ...original, default: { ...original, fileURLToPath }, fileURLToPath };
}
