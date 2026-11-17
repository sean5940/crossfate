// @vitest-environment node
/**
 * 서버 보상 건수 표 인수 테스트다. TC-ad-open-global-010 을 d1·파일 두 저장소에서 같은 단언으로 본다.
 *
 * 파일 머리 단언은 `AD_REWARD_COUNT_COLUMNS` 하나다(TASK-0a 가 채운 값). 열기는 `openWithAd` 로 실제 처리기를 거친다.
 * 저장소 메서드와 처리기 호출은 `settle` 로 감싸 스텁이 던져도 assertion 실패로 끝난다.
 * 파일 저장소에서 「건수를 담은 파일」 은 KST 날짜 값(`"2026-12-01"`)이 JSON 문자열로 든 파일이다.
 * 요청 행의 만든 시각(`"2026-12-01T03:00:00.000Z"`)은 따옴표 안 글이 달라 여기에 걸리지 않는다.
 */

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { AD_REWARD_COUNT_COLUMNS } from "@/server/ad-unlock/store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { stubGlobalLaunchEnv } from "../global-launch/support/switch";
import { COUNT_COLUMNS, DAY0, DAY1, PII, T0, T_LATE, TOKEN_A, TOKEN_B } from "./support/constants";
import {
  STORE_KINDS,
  makeStore,
  newSigner,
  openWithAd,
  readDirTexts,
  resetSubjects,
  seedSubject,
  storeCall,
  type AdWorld,
  type MadeStore,
  type OpenedWithAd,
} from "./support/helpers";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../global-launch/support/switch")).englishOnConfig(await o<object>()));
vi.mock("@/lib/db", async (o) => ({ ...(await o<object>()), ...(await import("./support/helpers")).subjectDbModule }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const made: MadeStore[] = [];

beforeAll(() => {
  // 파일 머리 단언: 건수 표 칸 상수가 테스트 계획의 칸과 차례까지 같다.
  expect([...AD_REWARD_COUNT_COLUMNS], "파일 머리 AD_REWARD_COUNT_COLUMNS").toEqual([...COUNT_COLUMNS]);
});

beforeEach(() => {
  resetSubjects();
  stubGlobalLaunchEnv();
});

afterEach(async () => {
  for (const one of made.splice(0)) await one.dispose();
  vi.unstubAllEnvs();
});

type CountRow = { kstDay: string; product: string; locale: string; count: number };

function sortedCounts(rows: readonly CountRow[]): CountRow[] {
  return [...rows].sort((a, b) => `${a.kstDay}${a.product}${a.locale}`.localeCompare(`${b.kstDay}${b.product}${b.locale}`));
}

/**
 * 건수 행을 읽는다. 저장소가 던지면 `{ ok: false }` 라 아래 `toEqual` 이 assertion 으로 실패한다.
 * 실패 메시지에 예외 글을 싣지 않는다. 리포트에서 assertion 실패와 예외 실패를 글로 구분할 때 섞이지 않게 하려는 것이다.
 */
async function counts(world: AdWorld): Promise<{ ok: boolean; rows: CountRow[] | string }> {
  const read = await storeCall(() => world.store.listRewardCounts());
  return read.ok ? { ok: true, rows: sortedCounts(read.value) } : { ok: false, rows: "읽기가 던졌다" };
}

describe("TC-ad-open-global-010 서버 보상 건수 표", () => {
  for (const kind of STORE_KINDS) {
    it(`TC-ad-open-global-010 서버 보상 건수 표는 날짜·상품·언어·건수 네 칸뿐이고 SSV 확인마다 그날 그 상품·언어 행이 1 늘며 식별 값이 없다 (${kind})`, async () => {
      expect([...AD_REWARD_COUNT_COLUMNS], `TC-010 머리 칸 상수 (${kind})`).toEqual([...COUNT_COLUMNS]);

      const one = await makeStore(kind);
      made.push(one);
      const world: AdWorld = { store: one.store, signer: await newSigner(), purchases: createMemoryPurchaseStore([]) };
      const R = await seedSubject({ product: "luck-deep", locale: "ko" });
      const M = await seedSubject({ product: "match-deep", locale: "en" });
      const opened: OpenedWithAd[] = [];

      // (1) T0 에 R 을 토큰 A 로 연다.
      opened.push(await openWithAd(world, TOKEN_A, "luck-deep", R, "ko", T0));
      expect(await counts(world), `TC-010 (1) 뒤 건수 행 (${kind})`).toEqual({
        ok: true,
        rows: [{ kstDay: DAY0, product: "luck-deep", locale: "ko", count: 1 }],
      });

      // (2) T0 에 R 을 토큰 B 로 연다. 같은 행이 2 가 되고 행이 늘지 않는다.
      opened.push(await openWithAd(world, TOKEN_B, "luck-deep", R, "ko", T0));
      expect(await counts(world), `TC-010 (2) 뒤 건수 행 (${kind})`).toEqual({
        ok: true,
        rows: [{ kstDay: DAY0, product: "luck-deep", locale: "ko", count: 2 }],
      });

      // (3) KST 다음 날 0시에 M 을 en 으로 토큰 A 로 연다.
      opened.push(await openWithAd(world, TOKEN_A, "match-deep", M, "en", T_LATE));
      const after = await counts(world);
      expect(after, `TC-010 (3) 뒤 건수 행 (${kind})`).toEqual({
        ok: true,
        rows: sortedCounts([
          { kstDay: DAY0, product: "luck-deep", locale: "ko", count: 2 },
          { kstDay: DAY1, product: "match-deep", locale: "en", count: 1 },
        ]),
      });

      // 건수 행 객체의 키는 넷뿐이고 어느 값에도 식별 값이 없다.
      const rows = Array.isArray(after.rows) ? after.rows : [];
      for (const row of rows) expect(Object.keys(row).sort(), `TC-010 건수 행 객체 키 (${kind})`).toEqual(["count", "kstDay", "locale", "product"]);
      const forbidden = [R, M, TOKEN_A, TOKEN_B, ...opened.flatMap((o) => (o.requestId === null ? [] : [o.requestId])), ...PII];
      const rowText = JSON.stringify(rows);
      expect(forbidden.filter((value) => rowText.includes(value)), `TC-010 건수 행에 든 식별 값 (${kind})`).toEqual([]);

      // (4) 표 칸 이름. d1 은 PRAGMA, 파일은 건수를 담은 파일 글이다.
      if (one.raw !== null) {
        const raw = one.raw;
        const info = await storeCall(async () =>
          (await raw.prepare("select name from pragma_table_info('ad_reward_counts') order by cid").run<{ name: string }>()).results.map((c) => c.name),
        );
        const names = info.ok ? info.value : [];
        expect([...names].sort(), `TC-010 (4) ad_reward_counts 칸 이름 집합 (${kind})`).toEqual([...COUNT_COLUMNS].sort());
        expect(names, `TC-010 (4) ad_reward_counts 칸 차례가 AD_REWARD_COUNT_COLUMNS 와 같다 (${kind})`).toEqual([...AD_REWARD_COUNT_COLUMNS]);
      }
      if (one.dir !== null) {
        const dir = one.dir;
        const files = await storeCall(() => readDirTexts(dir));
        const texts = files.ok ? files.value : {};
        // 건수 파일은 KST 다음 날 글(DAY1)이 든 파일이다. 다른 기록의 시각은 모두 UTC ISO 라 이 글이 나오지 않는다.
        // 따옴표를 붙이지 않아 건수 칸을 합성 키(`2026-12-02|match-deep|en`)로 적는 꼴도 고른다.
        const countFiles = Object.entries(texts).filter(([, text]) => text.includes(DAY1));
        expect(countFiles.length, `TC-010 (4) 건수를 담은 파일 수 (${kind})`).toBeGreaterThanOrEqual(1);
        for (const [name, text] of countFiles) {
          expect(forbidden.filter((value) => text.includes(value)), `TC-010 (4) 건수 파일 ${name} 에 든 식별 값 (${kind})`).toEqual([]);
        }
      }
    });
  }
});
