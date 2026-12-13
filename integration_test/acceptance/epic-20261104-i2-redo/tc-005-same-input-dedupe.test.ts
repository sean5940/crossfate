// @vitest-environment node
/**
 * 같은 초대에 같은 입력을 두 번 내면 서버가 궁합을 하나만 만들고 두 제출을 같은 궁합으로 보내는지 본다(TC-005).
 *
 * 제출은 운영 처리기를 그대로 부르는 `submitInviteFormForTest` 이고 행 수는 `inviteMatchCountForTest` 로 센다.
 * 동시 제출 판의 `created` 는 표 전체 행 수 차이라 두 관측이 겹치면 합이 어긋날 수 있다. 행 수 판정은 `inviteMatchCountForTest` 가 맡는다.
 * 머리 단언은 픽스처 `outcome.ok` 뿐이다. 그 값은 지금 코드에서도 참이라 이 TC 는 path·행 수·지문 단언에서 실패한다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetEpicContext } from "../epic-20261104/support/context";
import { resetFixtureWorld } from "../epic-20261104/support/fixtures";
import { BIRTH_LEAK_STRINGS, P2_INVITE, P2_NICK_INVITE, birthLeaks, seedP1Invite } from "./support/fixtures";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(async () => {
  await resetFixtureWorld();
  resetEpicContext();
});

type Observation = Awaited<ReturnType<typeof import("@/test-support/epic-20261104")["submitInviteFormForTest"]>>;

async function submit(inviteId: string, values: Readonly<Record<string, string>>): Promise<Observation> {
  const { submitInviteFormForTest } = await import("@/test-support/epic-20261104");
  return submitInviteFormForTest({ locale: "ko", inviteId, values, store: "ok" });
}

/** 제출이 성공했다고 단언하고 궁합 주소를 낸다. */
function pathOf(observed: Observation, what: string): string {
  expect(observed.outcome.ok, `${what} outcome.ok`).toBe(true);
  if (!observed.outcome.ok) throw new Error(`${what} 제출이 실패했다`);
  expect(observed.outcome.path, `${what} 궁합 주소`).toMatch(/\/match\//);
  return observed.outcome.path;
}

async function matchCount(inviteId: string): Promise<number> {
  const { inviteMatchCountForTest } = await import("@/test-support/epic-20261104-i2-redo");
  return inviteMatchCountForTest(inviteId);
}

describe("같은 입력 두 번 제출", () => {
  it("TC-epic-20261104-i2-redo-005 같은 초대에 같은 입력을 두 번 내면 서버가 궁합을 하나만 만들고 둘 다 같은 궁합으로 보낸다", async () => {
    const { inviteId: i1 } = await seedP1Invite();
    const { inviteId: i2 } = await seedP1Invite();
    const { inviteId: i3 } = await seedP1Invite();

    // (1) 차례로 두 번.
    const first = await submit(i1, P2_INVITE);
    const second = await submit(i1, P2_INVITE);
    const sequential = {
      paths: [pathOf(first, "(1) 첫 제출"), pathOf(second, "(1) 둘째 제출")],
      created: first.created + second.created,
      rows: await matchCount(i1),
    };

    // (2) 동시에 두 번.
    const [left, right] = await Promise.all([submit(i2, P2_INVITE), submit(i2, P2_INVITE)]);
    // `created` 는 호출마다 제출 전후 matches 표 행 수 차이로 센다. 두 호출이 겹치면 둘 다 0→1 을 보고 합이 2 가 될 수 있다.
    // 그래서 동시 판은 `created` 합 대신 그 초대의 행 수와 두 주소가 같은지로 판정한다.
    const concurrent = {
      paths: [pathOf(left, "(2) 한쪽 제출"), pathOf(right, "(2) 다른 쪽 제출")],
      rows: await matchCount(i2),
    };

    // (3) 생년월일 밖 한 칸만 다른 값.
    const plain = await submit(i3, P2_INVITE);
    const nick = await submit(i3, P2_NICK_INVITE);
    const different = { paths: [pathOf(plain, "(3) P2 제출"), pathOf(nick, "(3) 닉네임만 다른 제출")], rows: await matchCount(i3) };

    expect(
      { samePath: sequential.paths[0] === sequential.paths[1], created: sequential.created, rows: sequential.rows },
      "(1) 차례로 두 번 낸 같은 입력",
    ).toEqual({ samePath: true, created: 1, rows: 1 });
    expect(
      { samePath: concurrent.paths[0] === concurrent.paths[1], rows: concurrent.rows },
      "(2) 동시에 두 번 낸 같은 입력",
    ).toEqual({ samePath: true, rows: 1 });
    expect({ samePath: different.paths[0] === different.paths[1], rows: different.rows }, "(3) 한 칸만 다른 입력").toEqual({
      samePath: false,
      rows: 2,
    });

    const { inviteInputKey } = await import("@/lib/invite/submission");
    const reordered = Object.fromEntries(Object.entries(P2_INVITE).reverse());
    const keys = { plain: await inviteInputKey({ ...P2_INVITE }), reordered: await inviteInputKey(reordered), nick: await inviteInputKey({ ...P2_NICK_INVITE }) };
    expect(keys.plain, "P2 입력 지문 꼴").toMatch(/^v1:[0-9a-f]{64}$/);
    expect(keys.reordered, "키 순서만 바꾼 값의 지문").toBe(keys.plain);
    expect(keys.nick, "한 칸 바꾼 값의 지문").not.toBe(keys.plain);
    expect(birthLeaks(keys), `지문에 든 노출 검사 문자열(${BIRTH_LEAK_STRINGS.length}개 가운데)`).toEqual([]);
  });
});
