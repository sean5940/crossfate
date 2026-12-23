// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 유형 가르기를 바꾸기 전 판의 값을 뽑아 비교 기준 JSON 으로 쓴다(ADR-0079 2.7).
 * 결과 화면을 그려야 해서 vitest 로 돈다. 평소에는 건너뛰고 `dump-type-variety-base.ts` 가 환경 변수를 넣어 부를 때만 돈다.
 */

import { writeFileSync } from "node:fs";

import type { BirthInput } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import type { TypeVarietyBaseDump } from "../test-support/type-variety-base";
import { sortedJson } from "./sorted-json";

vi.mock("node:url", async (importOriginal) =>
  (await import("../test-support/type-variety-base")).observationNodeUrlModule(await importOriginal<typeof import("node:url")>()),
);
vi.mock("server-only", () => ({}));
vi.mock("next/headers", async () => (await import("../test-support/type-variety-base")).observationHeadersModule);
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, back: () => undefined, prefetch: () => undefined }),
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined }));

type LegacyShare = TypeVarietyBaseDump["legacyShares"][number];

const { TYPE_VARIETY_CAPTURE_BASE, TYPE_VARIETY_BASE_COMMIT, TYPE_VARIETY_BASE_OUT } = process.env;

/** 공유 행에 적는 고정 시각. 저장 코드가 적은 실제 시각은 돌릴 때마다 달라 이 값으로 바꾼다. */
const SHARE_CREATED_AT = "2026-09-06T00:00:00.000Z";
const PERSONAL_COUNT = 12;
const GROUP_COUNT = 10;
const COMPAT_COUNT = 10;
/** 유형 키가 바뀌는 입력을 개인·그룹·궁합마다 이만큼 넣는다. */
const CHANGED_COUNT = 3;

const pad = (value: number, width = 2) => String(value).padStart(width, "0");
const auditId = (n: number) => `audit-${pad(n, 4)}`;

/** 결과 화면 표본 34건. 뒤 넷은 2월 29일과 입춘 앞뒤다. */
function resultPageSamples(): { id: string; input: BirthInput }[] {
  const seoul = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };
  const regular = Array.from({ length: 30 }, (_, k): BirthInput => ({
    date: `${1950 + 2 * k}-${pad((k % 12) + 1)}-${pad((k % 28) + 1)}`,
    ...(k % 3 === 0 ? {} : { time: `${pad((k * 5) % 24)}:${pad((k * 7) % 60)}` }),
    gender: k % 2 === 0 ? "female" : "male",
    ...seoul,
  }));
  const edges: BirthInput[] = [
    { date: "1996-02-29", gender: "male", ...seoul },
    { date: "2024-02-29", time: "10:30", gender: "female", ...seoul },
    { date: "2025-02-03", gender: "female", ...seoul },
    { date: "2025-01-15", time: "07:20", gender: "male", ...seoul },
  ];
  return [...regular, ...edges].map((input, k) => ({ id: `page-${pad(k)}`, input }));
}

/** 공유마다 어느 표본이 들어가는지 정한다. */
function planShares(sampleIds: readonly string[], changedIds: readonly string[]) {
  const groups = Array.from({ length: GROUP_COUNT }, (_, k) => [0, 1, 2, 3].map((n) => auditId(40 * k + n)));
  const compats = Array.from({ length: COMPAT_COUNT }, (_, k) => [auditId(100 * k + 1), auditId(100 * k + 2)]);

  // 앞 세 그룹·궁합의 첫 사람을 바꿔 넣으므로 남는 사람과 겹치지 않는 표본에서 고른다.
  const seated = new Set([...groups, ...compats].flatMap((ids) => ids.slice(1)));
  const changed = changedIds.filter((id) => !seated.has(id)).slice(0, CHANGED_COUNT);
  if (changed.length < CHANGED_COUNT) throw new Error("유형 키가 바뀌는 표본이 모자란다.");
  changed.forEach((id, k) => {
    groups[k]![0] = id;
    compats[k]![0] = id;
  });

  const rest = sampleIds.filter((id) => !changed.includes(id)).slice(0, PERSONAL_COUNT - CHANGED_COUNT);
  return { personal: [...changed, ...rest], groups, compats };
}

/** 운영 저장 코드로 빈 DB 에 쓰고 행을 읽는다. 무작위 아이디와 시각만 정해진 값으로 바꾼다. */
async function share(kind: LegacyShare["kind"], id: string, members: readonly { id: string; input: BirthInput }[]): Promise<LegacyShare> {
  const { sqliteD1 } = await import("../lib/__tests__/sqliteD1");
  const { d1Store } = await import("../lib/db/d1");
  const { createD1GroupStore } = await import("../server/groups/d1-group-store");
  const db = sqliteD1();
  const store = d1Store(db);
  const stableIds = new Map<unknown, string>();
  const stored: string[] = [];
  for (const member of members) {
    const saved = await store.saveReading(member.input);
    stableIds.set(saved.id, member.id);
    stored.push(saved.id);
  }
  const tables = ["readings"];
  if (kind === "compat") {
    stableIds.set((await store.saveMatch(stored[0]!, stored[1]!)).id, id);
    tables.push("matches");
  }
  if (kind === "group") {
    const groups = createD1GroupStore(db);
    const now = new Date(SHARE_CREATED_AT);
    await groups.createGroup({ id, creatorResultId: stored[0]!, requestId: `${id}-create`, now });
    for (const [i, resultId] of stored.slice(1).entries()) {
      const added = await groups.addMember({ groupId: id, resultId, requestId: `${id}-join-${i + 2}`, now });
      if (added.result !== "added") throw new Error(`그룹 ${id} 에 넣지 못했다: ${added.result}`);
    }
    tables.push("work_groups", "work_group_members");
  }
  const rows: Record<string, unknown>[] = [];
  for (const table of tables) {
    const { results } = await db.prepare(`select * from ${table} order by rowid`).run<Record<string, unknown>>();
    for (const row of results) {
      const columns = Object.entries(row).map(([name, value]) => [
        name,
        name === "created_at" ? SHARE_CREATED_AT : (stableIds.get(value) ?? value),
      ]);
      rows.push({ table, ...Object.fromEntries(columns) });
    }
  }
  return { kind, id, rows };
}

describe.skipIf(TYPE_VARIETY_CAPTURE_BASE !== "1")("바꾸기 전 덤프", () => {
  it("유형 키·주소·결과 화면·공유 행을 JSON 으로 쓴다", { timeout: 1_200_000 }, async () => {
    if (!TYPE_VARIETY_BASE_COMMIT || !TYPE_VARIETY_BASE_OUT) {
      throw new Error("TYPE_VARIETY_BASE_COMMIT 과 TYPE_VARIETY_BASE_OUT 이 필요하다.");
    }
    const { computeAxes } = await import("@crossfate/axes");
    const { auditSample } = await import("../test-support/reading-accuracy");
    const { changedAuditIds } = await import("../test-support/type-variety");
    const { resultPageObservation, sitemapPaths, typePagePaths } = await import("../test-support/type-variety-base");

    const samples = auditSample();
    const inputs = new Map(samples.map(({ id, input }) => [id, input]));
    const membersOf = (ids: readonly string[]) => ids.map((id) => ({ id, input: inputs.get(id)! }));

    const resultPages: TypeVarietyBaseDump["resultPages"][number][] = [];
    for (const { id, input } of resultPageSamples()) {
      const { sections, events } = await resultPageObservation(input, "ko");
      const names = events.map(({ name }) => name);
      expect(names, id).toEqual(expect.arrayContaining(["result_view", "result_section_open", "trait_feedback"]));
      resultPages.push({
        id,
        sections,
        events: events.map(({ name, params }) => ({ name, paramNames: Object.keys(params).sort() })),
      });
    }

    const plan = planShares(samples.map(({ id }) => id), changedAuditIds());
    const legacyShares: LegacyShare[] = [];
    for (const id of plan.personal) legacyShares.push(await share("personal", id, membersOf([id])));
    for (const [k, ids] of plan.groups.entries()) legacyShares.push(await share("group", `audit-group-${pad(k)}`, membersOf(ids)));
    for (const [k, ids] of plan.compats.entries()) legacyShares.push(await share("compat", `audit-match-${pad(k)}`, membersOf(ids)));

    const dump: TypeVarietyBaseDump = {
      baseCommit: TYPE_VARIETY_BASE_COMMIT,
      sampleB: samples.map(({ id, input }) => ({ id, typeKey: computeAxes(input).typeKey })),
      sitemapPaths: await sitemapPaths(),
      typePagePaths: await typePagePaths(),
      resultPages,
      legacyShares,
    };
    writeFileSync(TYPE_VARIETY_BASE_OUT, sortedJson(dump));
  });
});
