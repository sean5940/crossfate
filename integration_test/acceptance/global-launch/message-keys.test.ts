// @vitest-environment node
/**
 * 문구 파일 키 짝 인수 테스트다. TC-global-launch-004(저장소 문구 파일의 키 짝)·005(키 짝 도우미가 결함을 잡는지)를 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `isLocaleEnabled('en')` 이 true 인지 본다.
 * 이 파일은 화면을 그리지 않아 `payButtonCount`·`hangulCount('Life 원 Flow')` 는 부르지 않는다.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { isLocaleEnabled } from "@/i18n/config";
import { emptyMessageKeys, flattenMessageKeys, missingMessageKeys } from "@/i18n/message-keys";

import { settle, describeError } from "../open-to-unlock/support/assert-helpers";
import { expectHeads } from "./support/keys";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));

const tempRoots: string[] = [];

afterEach(() => {
  for (const root of tempRoots.splice(0)) rmSync(root, { recursive: true, force: true });
});
afterEach(restoreEnv);
afterEach(() => expectHeads({ isLocaleEnabled }));

/** 빠진 키·빈 값·배열 원소 결함이 든 문구 파일 한 쌍을 임시 디렉터리에 쓴다. */
function writeDefectiveMessages(): string {
  const root = mkdtempSync(join(tmpdir(), "gl-message-keys-"));
  tempRoots.push(root);
  mkdirSync(join(root, "ko"));
  mkdirSync(join(root, "en"));
  writeFileSync(join(root, "ko", "a.json"), JSON.stringify({ x: "가", y: { z: "나" }, list: ["다", "라"] }));
  writeFileSync(join(root, "en", "a.json"), JSON.stringify({ x: "X", y: { z: "  " }, list: ["D"] }));
  return root;
}

describe("TC-global-launch-004 저장소 문구 파일의 키 짝", () => {
  it("TC-global-launch-004 한국어 문구 파일의 키가 영어 문구 파일에 모두 있고 영어 값에 빈 문자열이 없다", async () => {
    const flat = await settle(() => flattenMessageKeys("ko"));
    const missing = await settle(() => missingMessageKeys("ko", "en"));
    const empty = await settle(() => emptyMessageKeys("en"));

    expect(flat.ok && flat.value.size, `한국어 문구 키 수 ${flat.ok ? "" : describeError(flat.error)}`).toBeGreaterThan(0);
    expect(missing.ok && missing.value, `영어에 빠진 키 ${missing.ok ? "" : describeError(missing.error)}`).toEqual([]);
    expect(empty.ok && empty.value, `영어의 빈 값 키 ${empty.ok ? "" : describeError(empty.error)}`).toEqual([]);
  });
});

describe("TC-global-launch-005 키 짝 도우미의 결함 검출", () => {
  it("TC-global-launch-005 빠진 배열 원소·공백뿐인 값을 잡고 평탄화 키 집합이 네 개다", async () => {
    const root = writeDefectiveMessages();

    const missing = await missingMessageKeys("ko", "en", root);
    const empty = await emptyMessageKeys("en", root);
    const flat = await flattenMessageKeys("ko", root);

    expect(missing, "영어에 빠진 키").toEqual(["a.list[1]"]);
    expect(empty, "영어의 빈 값 키").toEqual(["a.y.z"]);
    expect([...flat.keys()].sort(), "한국어 평탄화 키").toEqual(["a.list[0]", "a.list[1]", "a.x", "a.y.z"]);
  });
});
