/**
 * 임시 디렉터리 위의 파일 저장소를 만든다.
 *
 * `createTempFileStore()` 는 OS 임시 경로 아래에 디렉터리를 만들고 `createFilePurchaseStore(dir)` 로 저장소를 만든다.
 * 시험이 끝나면 `dispose()` 를 불러 디렉터리를 지운다. 만드는 일과 지우는 일 모두 동기로 처리해서 `await` 를 빠뜨릴 일이 없다.
 *
 * 저장소 안에 파일을 남기지 않으려고 `.data/` 가 아니라 임시 경로를 쓴다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { createFilePurchaseStore } from "@/server/purchases/file-purchase-store";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

export function createTempFileStore(): { dir: string; store: PurchaseStore; dispose: () => void } {
  const dir = mkdtempSync(path.join(tmpdir(), "crossfate-acceptance-"));
  return {
    dir,
    store: createFilePurchaseStore(dir),
    dispose: () => rmSync(dir, { recursive: true, force: true }),
  };
}
