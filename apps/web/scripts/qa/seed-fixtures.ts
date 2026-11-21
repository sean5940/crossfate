/**
 * 개발 서버 저장소에 대비·첫 화면 점검용 픽스처를 넣는 스크립트다 (ADR-0029 2.10, TC-epic-20261104-003·047).
 * 지어낸 생년월일의 P1·P2 결과, P1 이 만든 초대, 둘이 이룬 잠긴 궁합, 열기 전 구매(P1 luck-deep), 그룹 하나를 넣고
 * 아이디를 JSON 으로 표준 출력에 낸다. `contrast-audit.ts`·`first-view-check.ts` 가 그 JSON 을 `--seed` 로 읽는다.
 * P1 은 luck-deep 을 이미 샀으므로 P1 의 결제 주소는 결과 화면으로 넘어간다. luck-deep 결제 화면은 구매 없는 P2 로 연다.
 * 실제 사람의 정보는 쓰지 않는다. 만들어지는 `apps/web/.data/` 에는 시험용 생년월일이 있으므로 커밋하지 않는다.
 *
 * 사용법: `node apps/web/scripts/qa/seed-fixtures.ts > seed.json`
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 결과·궁합·구매·그룹은 앱이 쓰는 저장소 함수를 거쳐 만들고 JSON 을 손으로 짜지 않는다.
 * 저장소 모듈은 확장자 없는 상대 import 를 써서 직접 실행할 때 `scripts/ops/alias-hook.mjs` 를 먼저 건다.
 */

import { createHmac, randomBytes } from "node:crypto";
import { register } from "node:module";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "@crossfate/engines";

import { newId } from "../../lib/db/types.ts";
import type { Store } from "../../lib/db/types.ts";
import type { GroupStore } from "../../server/groups/group-store.ts";

const SEOUL = {
  lat: 37.5665,
  lon: 126.978,
  tzOffsetMinutes: 540,
  place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" },
} as const;

/** P1: 모든 칸이 있다. 인수 시험 support 의 P1 과 같은 값이다. */
export const SEED_P1: BirthInput = { date: "1990-05-17", time: "08:30", gender: "male", ...SEOUL };
export const SEED_P1_NICKNAME = "별빛테스트";
/** P2: 시각이 없고 닉네임이 없다. 인수 시험 support 의 P2 와 같은 값이다. */
export const SEED_P2: BirthInput = { date: "1985-11-03", gender: "female", ...SEOUL };

export interface SeedOutput {
  p1ResultId: string;
  p2ResultId: string;
  /** 초대 주소의 아이디는 초대한 사람(P1)의 결과 아이디 그 자체다. */
  inviteId: string;
  matchId: string;
  groupId: string;
  /** P1·P2 결과의 소유 쿠키(`Cookie` 헤더 값)다. 서명 열쇠가 없으면 빈 글이다. */
  ownerCookie: string;
}

export interface SeedInput {
  store: Store;
  groups: GroupStore;
  now?: Date;
  /** 결과 아이디로 소유 쿠키 헤더를 만든다. 안 넘기면 빈 글이다. */
  ownerCookie?: (ids: readonly string[]) => Promise<string>;
}

/** 저장소에 픽스처를 넣고 아이디를 낸다. 아이디는 부를 때마다 새로 만들어져 이미 있는 저장소에 다시 넣어도 겹치지 않는다. */
export async function seedFixtures(input: SeedInput): Promise<SeedOutput> {
  const { store, groups } = input;
  const now = input.now ?? new Date();

  const p1 = await store.saveReading(SEED_P1, SEED_P1_NICKNAME);
  const p2 = await store.saveReading(SEED_P2);
  const match = await store.saveMatch(p1.id, p2.id);

  // 열기 전 구매: 결제는 확인됐고 열람 시각이 없다. 금액·결제 번호는 개발용 값이다.
  const purchase = await store.recordPurchase("luck-deep", p1.id, null, true, {
    amount: 1000,
    paymentId: `seed-payment-${p1.id}`,
    consentedAt: now.toISOString(),
  });
  if (purchase === null) throw new Error(`구매 기록을 넣지 못했다: luck-deep ${p1.id}`);

  const groupId = newId(randomBytes(6));
  const created = await groups.createGroup({ id: groupId, creatorResultId: p1.id, requestId: `seed-${groupId}`, now });
  if (!created.created) throw new Error(`그룹을 만들지 못했다: ${groupId}`);

  return {
    p1ResultId: p1.id,
    p2ResultId: p2.id,
    inviteId: p1.id,
    matchId: match.id,
    groupId,
    ownerCookie: (await input.ownerCookie?.([p1.id, p2.id])) ?? "",
  };
}

/**
 * `lib/ownership.ts` 의 `ownerCookieHeader` 와 같은 서명(`own_<결과 아이디>=<HMAC-SHA256 base64url>`)을 만든다.
 * 그 모듈은 `next/headers` 를 import 해 그냥 node 로는 못 읽는다. 열쇠는 환경 값 `OWNER_SECRET` 이고 없으면 개발 서버 기본값이다.
 * 개발 서버가 `.env` 로 다른 `OWNER_SECRET` 을 받는 환경이면 같은 값을 환경 값으로 넘겨 돌린다.
 */
export async function devOwnerCookieHeader(ids: readonly string[]): Promise<string> {
  const key = process.env.OWNER_SECRET || DEV_OWNER_KEY;
  return ids.map((id) => `own_${id}=${createHmac("sha256", key).update(id).digest("base64url")}`).join("; ");
}

const DEV_OWNER_KEY = "crossfate-local-dev-only";

/** 직접 실행할 때만 쓴다. 개발 서버가 보는 `apps/web/.data` 에 넣으려고 작업 폴더를 `apps/web` 으로 옮긴 뒤 저장소를 불러온다. */
async function seedDevServerStore(): Promise<{ output: SeedOutput }> {
  register(new URL("../ops/alias-hook.mjs", import.meta.url));
  process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
  const { fileStore, DATA_DIR } = await import("../../lib/db/file.ts");
  const { createFileGroupStore } = await import("../../server/groups/file-group-store.ts");

  const output = await seedFixtures({ store: fileStore(), groups: createFileGroupStore(DATA_DIR), ownerCookie: devOwnerCookieHeader });
  return { output };
}

if (process.argv[1]?.endsWith("seed-fixtures.ts")) {
  seedDevServerStore().then(
    ({ output }) => {
      console.log(JSON.stringify(output, null, 2));
      console.error("지어낸 생년월일이 apps/web/.data/ 에 들어갔다. 이 폴더는 커밋하지 않는다.");
    },
    (error: unknown) => {
      console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
      process.exitCode = 1;
    },
  );
}
