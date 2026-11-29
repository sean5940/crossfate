// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { emptyMessageKeys, flattenMessageKeys, missingMessageKeys } from "../../i18n/message-keys";

const tempRoots: string[] = [];

afterEach(() => {
  for (const root of tempRoots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function writePair(ko: unknown, en: unknown): string {
  const root = mkdtempSync(join(tmpdir(), "message-keys-"));
  tempRoots.push(root);
  mkdirSync(join(root, "ko"));
  mkdirSync(join(root, "en"));
  writeFileSync(join(root, "ko", "a.json"), JSON.stringify(ko));
  writeFileSync(join(root, "en", "a.json"), JSON.stringify(en));
  return root;
}

describe("문구 파일 키 짝 점검", () => {
  it("저장소의 한국어 문구 키가 영어 문구에 모두 있고 영어 값에 빈 문자열이 없다", async () => {
    // home-omikuji-entry 는 한국어 첫 화면에만 띄우는 입구 문구라 영어 판을 두지 않는다(ADR-0055 2.1).
    const koOnly = ["home-omikuji-entry."];
    const missing = (await missingMessageKeys("ko", "en")).filter((key) => !koOnly.some((p) => key.startsWith(p)));
    expect(missing).toEqual([]);
    expect(await emptyMessageKeys("en")).toEqual([]);
  });

  it("영어 배열이 한국어보다 짧으면 빠진 원소 위치를 키로 알려 준다", async () => {
    const root = writePair({ list: ["가", "나"], y: { z: "다" } }, { list: ["A"], y: { z: "C" } });

    expect(await missingMessageKeys("ko", "en", root)).toEqual(["a.list[1]"]);
  });

  it("공백뿐인 중첩 값은 빈 값으로 잡고 채워진 값은 잡지 않는다", async () => {
    const root = writePair({ x: "가", y: { z: "나" } }, { x: "X", y: { z: "  " } });

    expect(await emptyMessageKeys("en", root)).toEqual(["a.y.z"]);
    expect([...(await flattenMessageKeys("ko", root)).keys()].sort()).toEqual(["a.x", "a.y.z"]);
  });
});
